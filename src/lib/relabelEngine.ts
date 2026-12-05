import type {
  CandidateContext,
  LabelResponsePayload,
  NameStatus,
  ValidatedElementLabel,
} from '../shared/schema';

const JUNK_NAMES = new Set([
  'button',
  'link',
  'icon',
  'image',
  'img',
  'untitled',
  'click here',
  'here',
  'more',
  'submit',
  '×',
  'x',
  '…',
  '...',
  '>',
  '<',
  '+',
  '-',
  '•',
]);

const FILENAME_RX = /^[a-z0-9_-]+\.(png|jpe?g|gif|svg|webp|ico)$/i;
const BARE_URL_RX = /^https?:\/\/\S+$/i;

export interface ScannedCandidate {
  element: HTMLElement;
  context: CandidateContext;
}

interface OriginalAttributes {
  ariaLabel: string | null;
  dataRelabel: string | null;
  dataRelabelConfidence: string | null;
  dataRelabelRisk: string | null;
}

const originalAttrStore = new WeakMap<HTMLElement, OriginalAttributes>();

export function computeAccessibleName(el: HTMLElement): {
  name: string;
  source: 'aria' | 'label' | 'text' | 'placeholder' | 'title' | 'none';
} {
  const labelledBy = el.getAttribute('aria-labelledby');
  if (labelledBy) {
    const text = labelledBy
      .split(/\s+/)
      .map((id) => document.getElementById(id)?.textContent?.trim() ?? '')
      .filter(Boolean)
      .join(' ');
    if (text) return { name: text, source: 'aria' };
  }

  const ariaLabel = el.getAttribute('aria-label')?.trim();
  if (ariaLabel && !el.hasAttribute('data-relabel')) {
    return { name: ariaLabel, source: 'aria' };
  }

  if (el.id) {
    const assocLabel = document.querySelector(`label[for="${CSS.escape(el.id)}"]`);
    const labelText = assocLabel?.textContent?.trim();
    if (labelText) return { name: labelText, source: 'label' };
  }

  const wrappingLabel = el.closest('label');
  if (wrappingLabel) {
    const clone = wrappingLabel.cloneNode(true) as HTMLElement;
    clone.querySelectorAll('input, select, textarea, button').forEach((n) => n.remove());
    const text = clone.textContent?.trim();
    if (text) return { name: text, source: 'label' };
  }

  if (el instanceof HTMLImageElement && el.alt.trim()) {
    return { name: el.alt.trim(), source: 'text' };
  }

  const svgTitle = el.querySelector('svg > title')?.textContent?.trim();
  if (svgTitle) {
    return { name: svgTitle, source: 'text' };
  }

  const visibleText = (el.textContent ?? '').replace(/\s+/g, ' ').trim();
  if (visibleText) {
    return { name: visibleText, source: 'text' };
  }

  if (el instanceof HTMLInputElement || el instanceof HTMLTextAreaElement) {
    if (el.placeholder?.trim()) {
      return { name: el.placeholder.trim(), source: 'placeholder' };
    }
  }

  const title = el.getAttribute('title')?.trim();
  if (title) return { name: title, source: 'title' };

  return { name: '', source: 'none' };
}

export function classifyNameStatus(
  computed: ReturnType<typeof computeAccessibleName>
): NameStatus | 'named' {
  if (!computed.name || computed.source === 'none') return 'missing';
  if (computed.source === 'placeholder') return 'placeholder_only';

  const normalized = computed.name.trim().toLowerCase();
  if (
    JUNK_NAMES.has(normalized) ||
    FILENAME_RX.test(normalized) ||
    BARE_URL_RX.test(normalized)
  ) {
    return 'junk';
  }
  return 'named';
}

function buildStableSelector(el: HTMLElement, index: number): string {
  const fixtureId = el.getAttribute('data-fixture-control');
  if (fixtureId) return `[data-fixture-control="${fixtureId}"]`;
  const tag = el.tagName.toLowerCase();
  if (el.id) return `${tag}#${el.id}`;
  return `${tag}:nth-of-type(${index})`;
}

function isSensitiveControl(el: HTMLElement): boolean {
  if (el.hasAttribute('data-sensitive')) return true;
  if (el instanceof HTMLInputElement) {
    const type = el.type.toLowerCase();
    const ac = (el.getAttribute('autocomplete') ?? '').toLowerCase();
    if (type === 'password') return true;
    if (/(cc-number|cc-csc|cc-exp|one-time-code|current-password|new-password)/.test(ac)) {
      return true;
    }
  }
  return false;
}

export function scanFixtureCandidates(container: HTMLElement): ScannedCandidate[] {
  const containerRect = container.getBoundingClientRect();
  const nodes = Array.from(
    container.querySelectorAll<HTMLElement>(
      'button, a[href], input:not([type="hidden"]), select, textarea, [role="button"], [tabindex="0"]'
    )
  );

  const results: ScannedCandidate[] = [];
  let nextId = 1;

  for (const el of nodes) {
    if (el.closest('[data-relabel-ignore="true"]')) continue;
    if (el.getAttribute('aria-hidden') === 'true') continue;

    const rect = el.getBoundingClientRect();
    if (rect.width < 8 || rect.height < 8) continue;

    const computed = computeAccessibleName(el);
    const status = classifyNameStatus(computed);
    if (status === 'named') continue;

    const tag = el.tagName.toLowerCase();
    const role =
      el.getAttribute('role') ||
      (tag === 'a'
        ? 'link'
        : tag === 'input'
          ? 'textbox'
          : tag === 'select'
            ? 'combobox'
            : 'button');

    const parentCard = el.closest<HTMLElement>('[data-fixture-group]');
    const parentText = (parentCard?.getAttribute('data-fixture-group') ?? '').slice(0, 140);
    const nearbyHint = (el.getAttribute('data-nearby-context') ?? '').slice(0, 140);

    const iconHints: string[] = [];
    const iconName = el.getAttribute('data-icon-token');
    if (iconName) iconHints.push(`icon:${iconName}`);
    const svgPaths = el.querySelectorAll('svg path, svg circle, svg rect, svg line').length;
    if (svgPaths > 0) iconHints.push(`svg_primitives:${svgPaths}`);
    if (el instanceof HTMLInputElement && el.name) {
      iconHints.push(`input_name:${el.name}`);
    }
    if (el instanceof HTMLInputElement && el.placeholder) {
      iconHints.push(`placeholder:${el.placeholder}`);
    }

    let hrefSummary: string | null = null;
    if (el instanceof HTMLAnchorElement) {
      const rawHref = el.getAttribute('href') ?? '';
      hrefSummary = rawHref.split('?')[0].slice(0, 100) || null;
    } else if (el.hasAttribute('data-action-path')) {
      hrefSummary = (el.getAttribute('data-action-path') ?? '').split('?')[0].slice(0, 100);
    }

    const form = el.closest('form');
    const formAction = form?.getAttribute('data-form-action') ?? form?.getAttribute('action');
    const formContext = formAction ? `inside form[action=${formAction.split('?')[0]}]` : null;

    const candidate: CandidateContext = {
      id: nextId,
      selector: buildStableSelector(el, nextId),
      tag,
      role,
      type: el instanceof HTMLInputElement || el instanceof HTMLButtonElement ? el.type : null,
      bbox: {
        x: Math.round(rect.left - containerRect.left),
        y: Math.round(rect.top - containerRect.top),
        w: Math.round(rect.width),
        h: Math.round(rect.height),
      },
      state: {
        disabled: 'disabled' in el ? Boolean((el as HTMLButtonElement).disabled) : false,
        expanded: el.hasAttribute('aria-expanded')
          ? el.getAttribute('aria-expanded') === 'true'
          : null,
        checked:
          el instanceof HTMLInputElement && (el.type === 'checkbox' || el.type === 'radio')
            ? el.checked
            : null,
        pressed: el.hasAttribute('aria-pressed')
          ? el.getAttribute('aria-pressed') === 'true'
          : null,
        required: 'required' in el ? Boolean((el as HTMLInputElement).required) : false,
      },
      name_status: status,
      original_name: computed.name || '(empty)',
      nearby_text: nearbyHint,
      parent_text: parentText,
      href_summary: hrefSummary,
      icon_hints: iconHints,
      form_context: formContext,
      is_password_or_sensitive: isSensitiveControl(el),
    };

    results.push({ element: el, context: candidate });
    nextId += 1;
  }

  return results;
}

/**
 * Generates a realistic, high-contrast Set-of-Marks annotated JPEG snapshot of the fixture
 * container with mandatory pixel blackout redaction over sensitive/non-empty input fields.
 */
export function renderAnnotatedSetOfMarks(
  container: HTMLElement,
  candidates: ScannedCandidate[],
  fixtureTitle: string
): { dataUrl: string; base64: string; redactedCount: number } {
  const rect = container.getBoundingClientRect();
  const width = Math.max(640, Math.min(1100, Math.round(rect.width || 760)));
  const height = Math.max(420, Math.min(900, Math.round(rect.height || 520)));

  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext('2d');
  if (!ctx) {
    return { dataUrl: '', base64: '', redactedCount: 0 };
  }

  // Base obsidian canvas background
  ctx.fillStyle = '#111216';
  ctx.fillRect(0, 0, width, height);

  // Header strip inside specimen
  ctx.fillStyle = '#16171C';
  ctx.fillRect(0, 0, width, 34);
  ctx.strokeStyle = '#2B2D36';
  ctx.lineWidth = 1;
  ctx.beginPath();
  ctx.moveTo(0, 34);
  ctx.lineTo(width, 34);
  ctx.stroke();

  ctx.fillStyle = '#A78BFA';
  ctx.font = '500 12px "IBM Plex Mono", monospace';
  ctx.fillText(`SET-OF-MARKS SPECIMEN // ${fixtureTitle.toUpperCase()}`, 14, 21);

  const scaleX = width / Math.max(1, rect.width);
  const scaleY = height / Math.max(1, rect.height);

  // Draw group cards and text context so Vision model has spatial structure
  const groups = Array.from(container.querySelectorAll<HTMLElement>('[data-fixture-group]'));
  for (const g of groups) {
    const gr = g.getBoundingClientRect();
    const gx = (gr.left - rect.left) * scaleX;
    const gy = (gr.top - rect.top) * scaleY;
    const gw = gr.width * scaleX;
    const gh = gr.height * scaleY;

    ctx.fillStyle = '#16171C';
    ctx.fillRect(gx, gy, gw, gh);
    ctx.strokeStyle = '#2B2D36';
    ctx.lineWidth = 1;
    ctx.strokeRect(gx, gy, gw, gh);

    const groupLabel = g.getAttribute('data-fixture-group') ?? '';
    if (groupLabel) {
      ctx.fillStyle = '#F7F8F8';
      ctx.font = '600 13px "DM Sans", sans-serif';
      ctx.fillText(groupLabel.slice(0, 48), gx + 12, gy + 22);
    }
  }

  // Draw visible headings/text labels inside fixture
  const textNodes = Array.from(
    container.querySelectorAll<HTMLElement>('[data-specimen-text]')
  );
  for (const t of textNodes) {
    const tr = t.getBoundingClientRect();
    const tx = (tr.left - rect.left) * scaleX;
    const ty = (tr.top - rect.top) * scaleY + 13;
    ctx.fillStyle = '#A1A6B2';
    ctx.font = '400 12px "DM Sans", sans-serif';
    ctx.fillText((t.textContent ?? '').trim().slice(0, 72), tx, ty);
  }

  // Redact sensitive or non-empty input fields (Section 10.3)
  let redactedCount = 0;
  const allInputs = Array.from(container.querySelectorAll<HTMLInputElement>('input, textarea'));
  for (const inp of allInputs) {
    const shouldRedact =
      isSensitiveControl(inp) || (inp.value && inp.value.trim().length > 0);
    if (shouldRedact) {
      redactedCount += 1;
      const ir = inp.getBoundingClientRect();
      const ix = (ir.left - rect.left) * scaleX;
      const iy = (ir.top - rect.top) * scaleY;
      const iw = ir.width * scaleX;
      const ih = ir.height * scaleY;
      ctx.fillStyle = '#08090A';
      ctx.fillRect(ix, iy, iw, ih);
      ctx.strokeStyle = '#6D28D9';
      ctx.lineWidth = 1;
      ctx.strokeRect(ix, iy, iw, ih);
      ctx.fillStyle = '#F7F8F8';
      ctx.font = '500 11px "IBM Plex Mono", monospace';
      ctx.fillText('REDACTED PIXELS', ix + 8, iy + Math.min(ih - 6, 18));
    }
  }

  // Draw Set-of-Marks numbered bounding boxes (Section 5.5)
  for (const { context } of candidates) {
    const x = context.bbox.x * scaleX;
    const y = context.bbox.y * scaleY;
    const w = Math.max(24, context.bbox.w * scaleX);
    const h = Math.max(24, context.bbox.h * scaleY);

    // Subtle dark fill for control silhouette + icon token text so Vision sees symbol intent
    if (!context.is_password_or_sensitive) {
      ctx.fillStyle = '#1E1F25';
      ctx.fillRect(x, y, w, h);
      const token = context.icon_hints[0]?.replace(/^icon:/, '') ?? context.tag;
      ctx.fillStyle = '#F7F8F8';
      ctx.font = '500 10px "IBM Plex Mono", monospace';
      ctx.fillText(token.slice(0, 14), x + 4, y + h / 2 + 4);
    }

    // Luminous violet bounding rectangle
    ctx.strokeStyle = '#A78BFA';
    ctx.lineWidth = 2;
    ctx.strokeRect(x, y, w, h);

    // Numeric tag placed outside top-left corner where possible
    const tagText = String(context.id);
    const tagW = tagText.length > 1 ? 24 : 18;
    const tagH = 18;
    const tagX = Math.max(2, x - 2);
    const tagY = Math.max(36, y - tagH - 1);

    ctx.fillStyle = '#6D28D9';
    ctx.fillRect(tagX, tagY, tagW, tagH);
    ctx.fillStyle = '#FFFFFF';
    ctx.font = '600 11px "IBM Plex Mono", monospace';
    ctx.fillText(tagText, tagX + 5, tagY + 13);
  }

  const dataUrl = canvas.toDataURL('image/jpeg', 0.82);
  const base64 = dataUrl.split(',')[1] ?? '';
  return { dataUrl, base64, redactedCount };
}

export function injectLabelsIntoFixture(
  candidates: ScannedCandidate[],
  labeledElements: ValidatedElementLabel[],
  includeUnverified: boolean
): number {
  const byId = new Map<number, ValidatedElementLabel>();
  for (const item of labeledElements) {
    byId.set(item.id, item);
  }

  let injectedCount = 0;

  for (const { element, context } of candidates) {
    const labelRec = byId.get(context.id);
    if (!labelRec || labelRec.decorative || !labelRec.display_label) continue;

    if (!originalAttrStore.has(element)) {
      originalAttrStore.set(element, {
        ariaLabel: element.getAttribute('aria-label'),
        dataRelabel: element.getAttribute('data-relabel'),
        dataRelabelConfidence: element.getAttribute('data-relabel-confidence'),
        dataRelabelRisk: element.getAttribute('data-relabel-risk'),
      });
    }

    if (labelRec.confidence_band === 'low') {
      if (!includeUnverified) continue;
      element.setAttribute('aria-label', `Unverified: ${labelRec.display_label}`);
    } else {
      element.setAttribute('aria-label', labelRec.display_label);
    }

    element.setAttribute('data-relabel', '1');
    element.setAttribute('data-relabel-confidence', labelRec.confidence_band);
    element.setAttribute('data-relabel-risk', labelRec.risk);
    injectedCount += 1;
  }

  return injectedCount;
}

export function undoFixtureLabels(candidates: ScannedCandidate[]): number {
  let restored = 0;
  for (const { element } of candidates) {
    const orig = originalAttrStore.get(element);
    if (!orig) {
      if (element.hasAttribute('data-relabel')) {
        element.removeAttribute('aria-label');
        element.removeAttribute('data-relabel');
        element.removeAttribute('data-relabel-confidence');
        element.removeAttribute('data-relabel-risk');
        restored += 1;
      }
      continue;
    }

    if (orig.ariaLabel === null) element.removeAttribute('aria-label');
    else element.setAttribute('aria-label', orig.ariaLabel);

    if (orig.dataRelabel === null) element.removeAttribute('data-relabel');
    else element.setAttribute('data-relabel', orig.dataRelabel);

    if (orig.dataRelabelConfidence === null) element.removeAttribute('data-relabel-confidence');
    else element.setAttribute('data-relabel-confidence', orig.dataRelabelConfidence);

    if (orig.dataRelabelRisk === null) element.removeAttribute('data-relabel-risk');
    else element.setAttribute('data-relabel-risk', orig.dataRelabelRisk);

    originalAttrStore.delete(element);
    restored += 1;
  }
  return restored;
}

export function formatReadAloudAnnouncement(
  item: ValidatedElementLabel,
  fallbackRole: string
): string {
  const role = item.role_suggestion || fallbackRole || 'button';
  const baseLabel = item.display_label || 'Unlabeled control';
  const lowSuffix = item.confidence_band === 'low' ? ' Low confidence.' : '';
  return `${baseLabel}. ${role}.${lowSuffix}`;
}

export function cancelSpeech(): void {
  if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
    window.speechSynthesis.cancel();
  }
}

export function speakText(text: string, rate = 1.0, onEnd?: () => void): boolean {
  if (typeof window === 'undefined' || !('speechSynthesis' in window)) {
    return false;
  }
  window.speechSynthesis.cancel();
  const utterance = new SpeechSynthesisUtterance(text);
  utterance.rate = Math.max(0.6, Math.min(1.8, rate));
  if (onEnd) {
    utterance.onend = onEnd;
    utterance.onerror = onEnd;
  }
  window.speechSynthesis.speak(utterance);
  return true;
}

export interface PrivacyDecision {
  status: 'allowed' | 'blocked_domain' | 'dom_only_recommended';
  category: string;
  reason: string;
  action: string;
}

const BLOCKED_DOMAIN_RULES: Array<{ pattern: RegExp; category: string; reason: string }> = [
  {
    pattern: /^(chrome|chrome-extension|edge|about|file):\/\//i,
    category: 'Browser Internal / Local Protocol',
    reason: 'Relabel refuses capture on browser-internal or local file protocols by default.',
  },
  {
    pattern: /(chase|bankofamerica|wellsfargo|citibank|stripe\.com\/dashboard|paypal|fidelity|schwab|vanguard|bank)\./i,
    category: 'Banking & Finance',
    reason: 'Financial portals are on the default hard blocklist. No screenshots or DOM text leave the browser.',
  },
  {
    pattern: /(mychart|epic|kaiserpermanente|anthem|uhc|questdiagnostics|health|patient)\./i,
    category: 'Healthcare Portal',
    reason: 'Medical and patient portals are hard-blocked to protect protected health information.',
  },
  {
    pattern: /(1password|bitwarden|lastpass|dashlane|vault)\./i,
    category: 'Password Manager',
    reason: 'Credential vaults are permanently blocked from screenshot capture.',
  },
  {
    pattern: /(mail\.google|outlook\.live|mail\.proton|fastmail|webmail)\./i,
    category: 'Webmail & Private Inbox',
    reason: 'Private email inboxes are hard-blocked to prevent personal correspondence from leaving the device.',
  },
  {
    pattern: /\.(gov|mil)(\/|$)/i,
    category: 'Government / Tax / Identity Portal',
    reason: 'Government and identity portals are blocked by default.',
  },
];

export function evaluateUrlPrivacy(
  rawUrl: string,
  hasSensitiveFields: boolean,
  customBlocklist: string[] = []
): PrivacyDecision {
  const normalized = rawUrl.trim().toLowerCase();
  if (!normalized) {
    return {
      status: 'allowed',
      category: 'Standard Web Page',
      reason: 'Enter a domain or URL to inspect Relabel privacy policy enforcement.',
      action: 'Awaiting URL',
    };
  }

  for (const rule of BLOCKED_DOMAIN_RULES) {
    if (rule.pattern.test(normalized)) {
      return {
        status: 'blocked_domain',
        category: rule.category,
        reason: rule.reason,
        action: 'Capture refused — zero bytes sent',
      };
    }
  }

  const matchedCustom = customBlocklist.find((entry) =>
    entry.trim() ? normalized.includes(entry.trim().toLowerCase()) : false
  );
  if (matchedCustom) {
    return {
      status: 'blocked_domain',
      category: 'User Blocklist',
      reason: `Matched your custom blocklist entry "${matchedCustom}".`,
      action: 'Capture refused — user rule',
    };
  }

  if (hasSensitiveFields) {
    return {
      status: 'dom_only_recommended',
      category: 'Sensitive Form Detected (Password / Card / OTP)',
      reason:
        'Detected password, credit-card, or OTP inputs. Relabel defaults to DOM-only heuristics with lower confidence, or blacks out sensitive pixels before any opt-in capture.',
      action: 'DOM-only fallback (no screenshot sent)',
    };
  }

  return {
    status: 'allowed',
    category: 'Standard Public Web Page',
    reason:
      'Eligible for user-triggered Set-of-Marks capture after first-run consent. Non-empty inputs remain pixel-redacted.',
    action: 'Permitted on user gesture (Alt+Shift+L)',
  };
}

export function exportAuditReport(
  format: 'json' | 'csv',
  fixtureName: string,
  candidates: ScannedCandidate[],
  response: LabelResponsePayload
): void {
  const byId = new Map(response.elements.map((e) => [e.id, e]));
  const rows = candidates.map(({ context }) => {
    const rec = byId.get(context.id);
    return {
      id: context.id,
      selector: context.selector ?? '',
      tag: context.tag,
      role: rec?.role_suggestion ?? context.role,
      old_name: context.original_name ?? '(empty)',
      suggested_label: rec?.display_label ?? '',
      confidence: rec ? Number(rec.confidence.toFixed(2)) : 0,
      confidence_band: rec?.confidence_band ?? 'low',
      risk: rec?.risk ?? 'none',
      injected: rec?.injected ?? false,
      reason: rec?.reason ?? '',
      fix_snippet: rec?.display_label
        ? `<${context.tag} aria-label="${rec.display_label.replace(/"/g, '&quot;')}">`
        : '',
    };
  });

  let content: string;
  let mime: string;
  let ext: string;

  if (format === 'json') {
    content = JSON.stringify(
      {
        fixture: fixtureName,
        model: response.model,
        source: response.source,
        page_summary: response.page_summary,
        exported_at: new Date().toISOString(),
        controls: rows,
      },
      null,
      2
    );
    mime = 'application/json';
    ext = 'json';
  } else {
    const headers = [
      'id',
      'selector',
      'tag',
      'role',
      'old_name',
      'suggested_label',
      'confidence',
      'confidence_band',
      'risk',
      'injected',
      'reason',
      'fix_snippet',
    ];
    const escapeCsv = (val: unknown) => `"${String(val ?? '').replace(/"/g, '""')}"`;
    const lines = [
      headers.join(','),
      ...rows.map((r) => headers.map((h) => escapeCsv(r[h as keyof typeof r])).join(',')),
    ];
    content = lines.join('\n');
    mime = 'text/csv;charset=utf-8';
    ext = 'csv';
  }

  const blob = new Blob([content], { type: mime });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = `relabel-audit-${fixtureName.toLowerCase().replace(/[^a-z0-9]+/g, '-')}.${ext}`;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);
}
