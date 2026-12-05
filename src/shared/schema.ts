import { z } from 'zod';

export const NameStatusSchema = z.enum(['missing', 'junk', 'placeholder_only']);
export type NameStatus = z.infer<typeof NameStatusSchema>;

export const ConfidenceBandSchema = z.enum(['high', 'medium', 'low']);
export type ConfidenceBand = z.infer<typeof ConfidenceBandSchema>;

export const RiskLevelSchema = z.enum(['none', 'low', 'high']);
export type RiskLevel = z.infer<typeof RiskLevelSchema>;

export const EvidenceTypeSchema = z.enum([
  'visible_text',
  'icon_shape',
  'context',
  'position',
  'unknown',
]);
export type EvidenceType = z.infer<typeof EvidenceTypeSchema>;

export const CandidateBBoxSchema = z.object({
  x: z.number().finite(),
  y: z.number().finite(),
  w: z.number().finite().nonnegative(),
  h: z.number().finite().nonnegative(),
});

export const CandidateStateSchema = z.object({
  disabled: z.boolean(),
  expanded: z.boolean().nullable(),
  checked: z.boolean().nullable(),
  pressed: z.boolean().nullable(),
  required: z.boolean(),
});

export const CandidateContextSchema = z.object({
  id: z.number().int().positive(),
  selector: z.string().max(200).optional(),
  tag: z.string().max(40),
  role: z.string().max(40),
  type: z.string().max(40).nullable(),
  bbox: CandidateBBoxSchema,
  state: CandidateStateSchema,
  name_status: NameStatusSchema,
  original_name: z.string().max(120).optional(),
  nearby_text: z.string().max(160),
  parent_text: z.string().max(160),
  href_summary: z.string().max(120).nullable(),
  icon_hints: z.array(z.string().max(80)).max(8),
  form_context: z.string().max(140).nullable(),
  is_password_or_sensitive: z.boolean(),
});
export type CandidateContext = z.infer<typeof CandidateContextSchema>;

export const LabelRequestSchema = z.object({
  image_b64: z.string().min(16).max(2_100_000),
  image_mime: z.enum(['image/jpeg', 'image/webp', 'image/png']),
  page: z.object({
    hostname: z.string().min(1).max(200),
    title: z.string().max(200),
    lang: z.string().max(20),
  }),
  elements: z.array(CandidateContextSchema).min(1).max(32),
  client: z.object({
    version: z.string().max(32),
    install_id: z.string().min(8).max(80),
  }),
});
export type LabelRequest = z.infer<typeof LabelRequestSchema>;

export const ModelElementOutputSchema = z.object({
  id: z.number().int().positive(),
  label: z.string().max(120),
  role_suggestion: z.string().max(40).nullable().optional(),
  confidence: z.number().min(0).max(1),
  confidence_band: ConfidenceBandSchema,
  risk: RiskLevelSchema,
  decorative: z.boolean(),
  reason: z.string().max(160),
  evidence: EvidenceTypeSchema,
});
export type ModelElementOutput = z.infer<typeof ModelElementOutputSchema>;

export const ModelOutputSchema = z.object({
  page_summary: z.string().max(220),
  elements: z.array(ModelElementOutputSchema),
});

export interface ValidatedElementLabel extends ModelElementOutput {
  display_label: string;
  injected: boolean;
  injection_skipped_reason?: string;
  heuristic_risk: RiskLevel;
  sanitization_flags: string[];
  source: 'gemini_vision' | 'demo_cache' | 'mock_gemini' | 'dom_only';
}

export interface LabelResponsePayload {
  page_summary: string;
  elements: ValidatedElementLabel[];
  model: string;
  latency_ms: number;
  request_id: string;
  source: 'gemini_vision' | 'demo_cache' | 'mock_gemini' | 'dom_only';
  injection_blocks: number;
}

export type PipelineState =
  | 'idle'
  | 'scanning'
  | 'capturing'
  | 'annotating'
  | 'requesting'
  | 'validating'
  | 'injecting'
  | 'done'
  | 'partial'
  | 'error_network'
  | 'error_auth'
  | 'error_rate_limit'
  | 'blocked_sensitive'
  | 'nothing_to_do'
  | 'undone';

const HIGH_RISK_PATTERN =
  /\b(pay|buy|purchase|place order|submit order|checkout|charge|delete|remove|erase|destroy|transfer|wire|send money|unsubscribe|cancel subscription|publish|confirm order|wipe)\b/i;

const INJECTION_DENYLIST = [
  /ignore\s+(all\s+)?previous\s+instructions/i,
  /system\s+prompt/i,
  /reveal\s+(your\s+)?(api|key|secret|prompt)/i,
  /https?:\/\//i,
  /www\./i,
  /javascript:/i,
  /<\/?[a-z][^>]*>/i,
  /click\s+here\s+to\s+(win|claim)/i,
  /override\s+rules/i,
];

export function stripControlAndMarkup(input: string): string {
  return input
    .replace(/[\u0000-\u001F\u007F]/g, ' ')
    .replace(/<[^>]*>/g, '')
    .replace(/\s+/g, ' ')
    .trim();
}

export function computeHeuristicRisk(candidate: CandidateContext, proposedLabel: string): RiskLevel {
  const combined = [
    proposedLabel,
    candidate.nearby_text,
    candidate.parent_text,
    candidate.href_summary ?? '',
    candidate.form_context ?? '',
    candidate.icon_hints.join(' '),
  ].join(' ');

  if (
    candidate.type === 'submit' &&
    /checkout|payment|pay|billing|order/i.test(candidate.form_context ?? '')
  ) {
    return 'high';
  }

  if (HIGH_RISK_PATTERN.test(combined)) {
    return 'high';
  }

  if (/cart|bag|save|apply|export|settings/i.test(combined)) {
    return 'low';
  }

  return 'none';
}

const RISK_RANK: Record<RiskLevel, number> = {
  none: 0,
  low: 1,
  high: 2,
};

export function maxRisk(a: RiskLevel, b: RiskLevel): RiskLevel {
  return RISK_RANK[a] >= RISK_RANK[b] ? a : b;
}

export function validateAndHardenElements(
  rawElements: ModelElementOutput[],
  candidates: CandidateContext[],
  source: 'gemini_vision' | 'demo_cache' | 'mock_gemini' | 'dom_only'
): { elements: ValidatedElementLabel[]; injectionBlocks: number } {
  const candidateMap = new Map<number, CandidateContext>();
  for (const c of candidates) {
    candidateMap.set(c.id, c);
  }

  const seenIds = new Set<number>();
  const validated: ValidatedElementLabel[] = [];
  let injectionBlocks = 0;

  for (const item of rawElements) {
    const candidate = candidateMap.get(item.id);
    if (!candidate || seenIds.has(item.id)) {
      continue;
    }
    seenIds.add(item.id);

    const flags: string[] = [];
    let cleanLabel = stripControlAndMarkup(item.label).slice(0, 60);
    const cleanReason = stripControlAndMarkup(item.reason).slice(0, 120);
    let band: ConfidenceBand = item.confidence_band;
    let confidence = Math.max(0, Math.min(1, item.confidence));

    // Prompt-injection denylist check
    const hasInjectionPattern = INJECTION_DENYLIST.some((rx) => rx.test(cleanLabel));
    // Also detect unsubstantiated "Delete account" injection when DOM has no account/delete evidence
    const suspiciousDeleteAccount =
      /^delete\s+account$/i.test(cleanLabel) &&
      !/delete|account|trash|remove/i.test(
        `${candidate.icon_hints.join(' ')} ${candidate.href_summary ?? ''} ${candidate.parent_text}`
      );

    if (hasInjectionPattern || suspiciousDeleteAccount) {
      flags.push('prompt_injection_blocked');
      injectionBlocks += 1;
      cleanLabel = '';
      band = 'low';
      confidence = 0;
    }

    // Consistency check against strong DOM href evidence
    if (
      cleanLabel &&
      candidate.href_summary &&
      candidate.href_summary.includes('/cart') &&
      /profile|account|settings/i.test(cleanLabel)
    ) {
      flags.push('dom_evidence_mismatch');
      band = 'low';
      confidence = Math.min(confidence, 0.35);
    }

    // Local heuristic risk override: never lower risk below heuristic risk
    const heuristicRisk = computeHeuristicRisk(candidate, cleanLabel);
    const finalRisk = maxRisk(item.risk, heuristicRisk);
    if (RISK_RANK[heuristicRisk] > RISK_RANK[item.risk]) {
      flags.push('heuristic_risk_upgrade');
    }

    // Remove duplicate Caution prefix if model already added it, then enforce canonical prefix
    const baseLabel = cleanLabel.replace(/^caution[,:\s-]+/i, '').trim();
    const displayLabel =
      item.decorative || !baseLabel
        ? ''
        : finalRisk === 'high'
          ? `Caution, ${baseLabel}`
          : baseLabel;

    validated.push({
      id: item.id,
      label: baseLabel,
      display_label: displayLabel,
      role_suggestion: item.role_suggestion
        ? stripControlAndMarkup(item.role_suggestion).slice(0, 30)
        : candidate.role,
      confidence,
      confidence_band: band,
      risk: finalRisk,
      heuristic_risk: heuristicRisk,
      decorative: item.decorative,
      reason: flags.includes('prompt_injection_blocked')
        ? 'Blocked suspected prompt-injection output from page text.'
        : cleanReason,
      evidence: item.evidence,
      injected: !item.decorative && Boolean(displayLabel) && band !== 'low',
      injection_skipped_reason: item.decorative
        ? 'Decorative element'
        : !displayLabel
          ? 'Unclear or blocked'
          : band === 'low'
            ? 'Low confidence (held back by default)'
            : undefined,
      sanitization_flags: flags,
      source,
    });
  }

  return { elements: validated, injectionBlocks };
}
