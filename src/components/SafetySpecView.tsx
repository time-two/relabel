import { useState } from 'react';
import { AlertTriangle, CheckCircle2, Lock, Plus, ShieldBan, Trash2 } from 'lucide-react';
import { evaluateUrlPrivacy } from '../lib/relabelEngine';

const QUICK_TEST_URLS = [
  { label: 'shop.example.com/catalog', url: 'https://shop.example.com/catalog', sensitive: false },
  { label: 'chase.com (Banking)', url: 'https://secure.chase.com/web/auth', sensitive: true },
  { label: 'mychart.org (Healthcare)', url: 'https://mychart.org/patient/visits', sensitive: false },
  { label: 'mail.google.com (Webmail)', url: 'https://mail.google.com/mail/u/0/', sensitive: false },
  { label: 'irs.gov (Government)', url: 'https://www.irs.gov/payments', sensitive: false },
  { label: 'chrome://settings', url: 'chrome://settings/passwords', sensitive: false },
  { label: 'shop.example.com/login (Password field)', url: 'https://shop.example.com/login', sensitive: true },
];

const MV3_PERMISSIONS = [
  {
    permission: 'activeTab',
    scope: 'Current tab only after user gesture',
    justification:
      'Authorizes captureVisibleTab and DOM injection strictly when the user presses Alt+Shift+L or clicks Relabel. Avoids broad <all_urls> host access.',
  },
  {
    permission: 'scripting',
    scope: 'On-demand content script injection',
    justification:
      'Injects the DOM scanner, accessible-name calculator, and reversible ARIA attribute writer into the active document.',
  },
  {
    permission: 'storage',
    scope: 'Local extension storage (24 h TTL cache)',
    justification:
      'Stores per-page fingerprint caches (hostname + path + DOM hash), user speech rate, blocklist rules, and first-run consent flag locally.',
  },
  {
    permission: 'sidePanel',
    scope: 'Chrome Side Panel API',
    justification:
      'Hosts the keyboard-accessible Relabel report panel, confidence/risk filters, read-aloud controller, and audit export.',
  },
  {
    permission: 'commands',
    scope: 'Configurable keyboard shortcut',
    justification:
      'Registers Alt+Shift+L (non-conflicting with NVDA/JAWS/VoiceOver single-key navigation shortcuts) to trigger relabeling.',
  },
];

export default function SafetySpecView() {
  const [testUrl, setTestUrl] = useState('https://secure.chase.com/web/auth');
  const [hasSensitiveField, setHasSensitiveField] = useState(false);
  const [customBlocklist, setCustomBlocklist] = useState<string[]>([
    'internal.company-hr.local',
    'payroll.example.com',
  ]);
  const [newBlockEntry, setNewBlockEntry] = useState('');

  const decision = evaluateUrlPrivacy(testUrl, hasSensitiveField, customBlocklist);

  function addBlockEntry() {
    const trimmed = newBlockEntry.trim().toLowerCase();
    if (!trimmed || customBlocklist.includes(trimmed)) return;
    setCustomBlocklist((prev) => [...prev, trimmed]);
    setNewBlockEntry('');
  }

  function removeBlockEntry(entry: string) {
    setCustomBlocklist((prev) => prev.filter((item) => item !== entry));
  }

  return (
    <div className="max-w-[1200px] mx-auto px-6 py-10 space-y-12">
      {/* Header */}
      <div className="border-b border-[#D4D1CA] pb-6 max-w-3xl">
        <p className="font-mono text-xs text-[#52524E] mb-2">
          Section 4, 8, 10 &amp; 11 · Engineering Architecture &amp; Privacy Guardrails
        </p>
        <h1 className="text-2xl sm:text-3xl font-medium tracking-[-0.02em] text-[#191919] mb-3">
          Privacy Policy, System Architecture &amp; Chrome MV3 Contract
        </h1>
        <p className="text-sm text-[#52524E] leading-relaxed">
          Relabel sends the visible portion of the current tab (annotated and redacted) to
          Google&apos;s Gemini API through a zero-retention proxy strictly after explicit user
          consent and an explicit user gesture. Sensitive domains are hard-blocked client-side
          before any pixels are captured.
        </p>
      </div>

      {/* Interactive Privacy & Blocklist Tester */}
      <section aria-labelledby="privacy-sim-heading" className="grid grid-cols-1 lg:grid-cols-12 gap-8">
        <div className="lg:col-span-7 bg-[#FFFFFF] border border-[#D4D1CA] rounded-[2px] p-6 space-y-5">
          <div>
            <h2 id="privacy-sim-heading" className="text-lg font-medium text-[#191919] mb-1">
              Interactive Sensitive-Site &amp; Blocklist Evaluator
            </h2>
            <p className="text-xs text-[#52524E]">
              Test how Relabel classifies URLs and sensitive form heuristics before invoking{' '}
              <code className="font-mono">chrome.tabs.captureVisibleTab</code>.
            </p>
          </div>

          <div className="space-y-3">
            <label htmlFor="privacy-url-input" className="block text-xs font-medium text-[#191919]">
              Target Page URL
            </label>
            <input
              id="privacy-url-input"
              type="text"
              value={testUrl}
              onChange={(e) => setTestUrl(e.target.value)}
              className="w-full h-11 px-3.5 bg-[#F5F4F0] border border-[#D4D1CA] font-mono text-xs text-[#191919] rounded-[2px]"
            />

            <label className="flex items-center gap-2.5 text-xs text-[#191919] cursor-pointer">
              <input
                type="checkbox"
                checked={hasSensitiveField}
                onChange={(e) => setHasSensitiveField(e.target.checked)}
                className="w-4 h-4 accent-[#C2410C]"
              />
              <span>
                Page contains visible password, credit card (<code>cc-number</code> /{' '}
                <code>cc-csc</code>), or <code>one-time-code</code> input
              </span>
            </label>
          </div>

          {/* Quick preset buttons */}
          <div className="flex flex-wrap gap-1.5">
            {QUICK_TEST_URLS.map((preset) => (
              <button
                key={preset.label}
                type="button"
                onClick={() => {
                  setTestUrl(preset.url);
                  setHasSensitiveField(preset.sensitive);
                }}
                className="min-h-[34px] px-2.5 bg-[#ECEAE4] hover:bg-[#E0DDD5] border border-[#D4D1CA] text-xs font-mono text-[#191919] rounded-[2px] cursor-pointer"
              >
                {preset.label}
              </button>
            ))}
          </div>

          {/* Live Decision Output */}
          <div
            role="status"
            aria-live="polite"
            className={`p-4 border rounded-[2px] ${
              decision.status === 'blocked_domain'
                ? 'bg-[#FEF2F2] border-[#DC2626]'
                : decision.status === 'dom_only_recommended'
                  ? 'bg-[#FFFBEB] border-[#D97706]'
                  : 'bg-[#ECFDF5] border-[#059669]'
            }`}
          >
            <div className="flex items-center gap-2 mb-1.5">
              {decision.status === 'blocked_domain' ? (
                <ShieldBan className="w-4 h-4 text-[#991B1B]" aria-hidden="true" />
              ) : decision.status === 'dom_only_recommended' ? (
                <AlertTriangle className="w-4 h-4 text-[#92400E]" aria-hidden="true" />
              ) : (
                <CheckCircle2 className="w-4 h-4 text-[#065F46]" aria-hidden="true" />
              )}
              <span className="text-sm font-medium text-[#191919]">{decision.category}</span>
            </div>
            <p className="text-xs text-[#191919] leading-relaxed mb-2">{decision.reason}</p>
            <p className="font-mono text-xs font-medium text-[#52524E]">
              Action: {decision.action}
            </p>
          </div>
        </div>

        {/* User-Editable Blocklist Panel */}
        <div className="lg:col-span-5 bg-[#FFFFFF] border border-[#D4D1CA] rounded-[2px] p-6 flex flex-col justify-between">
          <div>
            <div className="flex items-center gap-2 border-b border-[#D4D1CA] pb-3 mb-4">
              <Lock className="w-4 h-4 text-[#191919]" aria-hidden="true" />
              <h2 className="text-base font-medium text-[#191919]">
                User Blocklist (&ldquo;Never on this site&rdquo;)
              </h2>
            </div>
            <p className="text-xs text-[#52524E] leading-relaxed mb-4">
              In addition to built-in hard blocks (banking, health, webmail, password managers,
              government portals), users can permanently block any custom hostname.
            </p>

            <form
              onSubmit={(e) => {
                e.preventDefault();
                addBlockEntry();
              }}
              className="flex gap-2 mb-4"
            >
              <input
                type="text"
                value={newBlockEntry}
                onChange={(e) => setNewBlockEntry(e.target.value)}
                aria-label="Add domain to custom blocklist"
                placeholder="e.g. intranet.acme.org"
                className="flex-1 min-h-[38px] px-3 bg-[#F5F4F0] border border-[#D4D1CA] font-mono text-xs text-[#191919] rounded-[2px]"
              />
              <button
                type="submit"
                className="inline-flex items-center gap-1 min-h-[38px] px-3.5 bg-[#191919] text-white text-xs font-medium rounded-[2px] cursor-pointer"
              >
                <Plus className="w-3.5 h-3.5" aria-hidden="true" />
                Block
              </button>
            </form>

            <ul className="divide-y divide-[#ECEAE4] border border-[#D4D1CA] rounded-[2px]">
              {customBlocklist.map((entry) => (
                <li
                  key={entry}
                  className="px-3 py-2 flex items-center justify-between text-xs font-mono text-[#191919]"
                >
                  <span>{entry}</span>
                  <button
                    type="button"
                    aria-label={`Remove ${entry} from blocklist`}
                    onClick={() => removeBlockEntry(entry)}
                    className="p-1.5 text-[#52524E] hover:text-[#991B1B] cursor-pointer"
                  >
                    <Trash2 className="w-3.5 h-3.5" aria-hidden="true" />
                  </button>
                </li>
              ))}
            </ul>
          </div>

          <p className="mt-5 pt-3 border-t border-[#ECEAE4] font-mono text-[11px] text-[#52524E]">
            No retention · Proxy logs contain request_id, latency_ms, element_count, and HTTP
            status only.
          </p>
        </div>
      </section>

      {/* Orthographic System Architecture Diagram */}
      <section aria-labelledby="arch-diagram-heading" className="bg-[#FFFFFF] border border-[#D4D1CA] rounded-[2px] p-6">
        <div className="flex flex-wrap items-baseline justify-between gap-2 border-b border-[#D4D1CA] pb-3 mb-6">
          <h2 id="arch-diagram-heading" className="text-lg font-medium text-[#191919]">
            System Architecture (Chrome MV3 + Ephemeral-Token Proxy)
          </h2>
          <span className="font-mono text-xs text-[#52524E]">
            Zero API keys in browser bundle · Strict CSP · Closed Shadow Root overlay
          </span>
        </div>

        <div className="specimen-grid border border-[#D4D1CA] p-4 overflow-x-auto">
          <svg
            viewBox="0 0 960 270"
            role="img"
            aria-label="System architecture diagram: Chrome MV3 Content Script and Side Panel communicate with the Service Worker, which authenticates via an ephemeral session token to the zero-retention Backend Proxy, which calls Gemini Vision with strict JSON schema validation."
            className="w-full min-w-[720px] h-auto"
          >
            {/* Box 1: Content Script */}
            <rect x="16" y="24" width="230" height="220" fill="#FFFFFF" stroke="#191919" strokeWidth="1.5" />
            <rect x="16" y="24" width="230" height="32" fill="#ECEAE4" stroke="#191919" strokeWidth="1" />
            <text x="28" y="44" fontFamily="IBM Plex Mono, monospace" fontSize="11" fontWeight="600" fill="#191919">
              01. CONTENT SCRIPT (PER TAB)
            </text>
            <text x="28" y="78" fontFamily="DM Sans, sans-serif" fontSize="12" fill="#191919">
              • DOM scanner + W3C AccName
            </text>
            <text x="28" y="102" fontFamily="DM Sans, sans-serif" fontSize="12" fill="#191919">
              • Pixel blackout redaction
            </text>
            <text x="28" y="126" fontFamily="DM Sans, sans-serif" fontSize="12" fill="#191919">
              • Set-of-Marks numbering
            </text>
            <text x="28" y="150" fontFamily="DM Sans, sans-serif" fontSize="12" fill="#191919">
              • ARIA injector + WeakMap Undo
            </text>
            <text x="28" y="174" fontFamily="DM Sans, sans-serif" fontSize="12" fill="#191919">
              • Bounded MutationObserver
            </text>
            <text x="28" y="200" fontFamily="DM Sans, sans-serif" fontSize="12" fill="#52524E">
              • Closed Shadow DOM overlay
            </text>
            <text x="28" y="226" fontFamily="IBM Plex Mono, monospace" fontSize="10" fill="#C2410C">
              Never reads input.value / passwords
            </text>

            {/* Arrow 1 -> 2 */}
            <line x1="246" y1="134" x2="286" y2="134" stroke="#191919" strokeWidth="1.5" />
            <polygon points="286,130 294,134 286,138" fill="#191919" />

            {/* Box 2: Service Worker & Side Panel */}
            <rect x="294" y="24" width="210" height="220" fill="#FFFFFF" stroke="#191919" strokeWidth="1.5" />
            <rect x="294" y="24" width="210" height="32" fill="#ECEAE4" stroke="#191919" strokeWidth="1" />
            <text x="306" y="44" fontFamily="IBM Plex Mono, monospace" fontSize="11" fontWeight="600" fill="#191919">
              02. MV3 SERVICE WORKER
            </text>
            <text x="306" y="78" fontFamily="DM Sans, sans-serif" fontSize="12" fill="#191919">
              • captureVisibleTab (activeTab)
            </text>
            <text x="306" y="102" fontFamily="DM Sans, sans-serif" fontSize="12" fill="#191919">
              • Domain blocklist gate
            </text>
            <text x="306" y="126" fontFamily="DM Sans, sans-serif" fontSize="12" fill="#191919">
              • Fingerprint cache (24h TTL)
            </text>
            <text x="306" y="150" fontFamily="DM Sans, sans-serif" fontSize="12" fill="#191919">
              • Ephemeral token client
            </text>
            <text x="306" y="174" fontFamily="DM Sans, sans-serif" fontSize="12" fill="#191919">
              • Side Panel &amp; Read-Aloud
            </text>
            <text x="306" y="226" fontFamily="IBM Plex Mono, monospace" fontSize="10" fill="#52524E">
              Zod message validation
            </text>

            {/* Arrow 2 -> 3 */}
            <line x1="504" y1="134" x2="544" y2="134" stroke="#C2410C" strokeWidth="1.5" />
            <polygon points="544,130 552,134 544,138" fill="#C2410C" />
            <text x="506" y="118" fontFamily="IBM Plex Mono, monospace" fontSize="9.5" fill="#C2410C">
              HTTPS
            </text>

            {/* Box 3: Backend Proxy */}
            <rect x="552" y="24" width="200" height="220" fill="#F5F4F0" stroke="#191919" strokeWidth="1.5" />
            <rect x="552" y="24" width="200" height="32" fill="#191919" />
            <text x="564" y="44" fontFamily="IBM Plex Mono, monospace" fontSize="11" fontWeight="600" fill="#FFFFFF">
              03. BACKEND PROXY
            </text>
            <text x="564" y="78" fontFamily="DM Sans, sans-serif" fontSize="12" fill="#191919">
              • POST /api/v1/session
            </text>
            <text x="564" y="102" fontFamily="DM Sans, sans-serif" fontSize="12" fill="#191919">
              • POST /api/v1/label
            </text>
            <text x="564" y="126" fontFamily="DM Sans, sans-serif" fontSize="12" fill="#191919">
              • Per-install &amp; IP rate limit
            </text>
            <text x="564" y="150" fontFamily="DM Sans, sans-serif" fontSize="12" fill="#191919">
              • Injection denylist + risk max()
            </text>
            <text x="564" y="174" fontFamily="DM Sans, sans-serif" fontSize="12" fill="#191919">
              • Zero image/text retention
            </text>
            <text x="564" y="226" fontFamily="IBM Plex Mono, monospace" fontSize="10" fill="#065F46">
              GEMINI_API_KEY in env only
            </text>

            {/* Arrow 3 -> 4 */}
            <line x1="752" y1="134" x2="784" y2="134" stroke="#191919" strokeWidth="1.5" />
            <polygon points="784,130 792,134 784,138" fill="#191919" />

            {/* Box 4: Gemini Vision */}
            <rect x="792" y="48" width="152" height="172" fill="#FFFFFF" stroke="#C2410C" strokeWidth="1.5" />
            <rect x="792" y="48" width="152" height="32" fill="#C2410C" />
            <text x="804" y="68" fontFamily="IBM Plex Mono, monospace" fontSize="11" fontWeight="600" fill="#FFFFFF">
              04. GEMINI VISION
            </text>
            <text x="804" y="102" fontFamily="DM Sans, sans-serif" fontSize="12" fill="#191919">
              • Annotated JPEG
            </text>
            <text x="804" y="124" fontFamily="DM Sans, sans-serif" fontSize="12" fill="#191919">
              • DOM JSON context
            </text>
            <text x="804" y="146" fontFamily="DM Sans, sans-serif" fontSize="12" fill="#191919">
              • Structured Schema
            </text>
            <text x="804" y="168" fontFamily="DM Sans, sans-serif" fontSize="12" fill="#191919">
              • ThinkingLevel.LOW
            </text>
            <text x="804" y="202" fontFamily="IBM Plex Mono, monospace" fontSize="10" fill="#52524E">
              Env: GEMINI_MODEL
            </text>
          </svg>
        </div>
      </section>

      {/* Chrome MV3 Permissions Audit Table */}
      <section aria-labelledby="mv3-perms-heading">
        <div className="mb-4">
          <p className="font-mono text-xs text-[#52524E] mb-1">Least Privilege Manifest</p>
          <h2 id="mv3-perms-heading" className="text-xl font-medium text-[#191919]">
            Chrome MV3 Permissions Justification
          </h2>
        </div>

        <div className="bg-[#FFFFFF] border border-[#D4D1CA] rounded-[2px] overflow-x-auto">
          <table className="w-full text-left border-collapse text-sm">
            <thead>
              <tr className="border-b border-[#D4D1CA] bg-[#ECEAE4]">
                <th className="py-3 px-4 font-medium text-[#191919]">Permission</th>
                <th className="py-3 px-4 font-medium text-[#191919]">Scope</th>
                <th className="py-3 px-4 font-medium text-[#191919]">Engineering Justification</th>
              </tr>
            </thead>
            <tbody>
              {MV3_PERMISSIONS.map((row) => (
                <tr key={row.permission} className="border-b last:border-b-0 border-[#ECEAE4] align-top">
                  <td className="py-3 px-4 font-mono text-xs font-medium text-[#C2410C] whitespace-nowrap">
                    {row.permission}
                  </td>
                  <td className="py-3 px-4 text-xs text-[#191919] whitespace-nowrap">
                    {row.scope}
                  </td>
                  <td className="py-3 px-4 text-xs text-[#52524E] leading-relaxed">
                    {row.justification}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>
    </div>
  );
}
