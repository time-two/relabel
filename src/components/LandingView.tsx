import { ArrowRight, ShieldAlert, Check, Minus } from 'lucide-react';
import {
  PERFORMANCE_BUDGET_ROWS,
  SUCCESS_CRITERIA_ROWS,
  WEBAIM_2025_STATS,
} from '../data/fixturesData';

interface LandingViewProps {
  onOpenDemo: () => void;
  onOpenDeck: () => void;
  onOpenSafety: () => void;
}

const PIPELINE_STEPS = [
  {
    index: '01',
    title: 'DOM & W3C Accessible-Name Audit',
    summary:
      'Scans visible interactive controls (including open shadow roots and same-origin iframes), computes their accessible name per W3C AccName rules, and isolates only missing, junk, or placeholder-only controls.',
    detail: 'Budget <= 300 ms · Never overrides author-provided names',
    span: 'lg:col-span-7',
  },
  {
    index: '02',
    title: 'Pixel Redaction & Set-of-Marks Capture',
    summary:
      'Captures the active viewport after an explicit user gesture, blacks out password, card, OTP, and non-empty input pixels, and draws high-contrast numbered tags around each unlabeled target.',
    detail: 'Budget <= 400 ms · Grounded by ID, never coordinate guessing',
    span: 'lg:col-span-5',
  },
  {
    index: '03',
    title: 'Gemini Vision + Risk & Injection Guardrails',
    summary:
      'Sends the annotated JPEG and minimal DOM context through a zero-retention proxy to Gemini Vision in strict JSON schema mode. Server-side validation strips injection phrases and enforces Caution prefixes on high-risk actions.',
    detail: 'Budget <= 3.0 s · Local risk heuristic never downgraded by model',
    span: 'lg:col-span-5',
  },
  {
    index: '04',
    title: 'Reversible ARIA Injection for Existing Readers',
    summary:
      'Writes concise suggested names via setAttribute("aria-label", ...) with data-relabel markers so NVDA, JAWS, VoiceOver, and TalkBack announce them natively. One click restores the DOM byte-for-byte via WeakMap Undo.',
    detail: 'Budget <= 100 ms · Low-confidence suggestions held back by default',
    span: 'lg:col-span-7',
  },
];

export default function LandingView({
  onOpenDemo,
  onOpenDeck,
  onOpenSafety,
}: LandingViewProps) {
  return (
    <div className="w-full">
      {/* Hero Split */}
      <section className="max-w-[1200px] mx-auto px-6 pt-12 pb-12 lg:pt-16 lg:pb-16">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-stretch">
          <div className="lg:col-span-6 flex flex-col justify-between">
            <div>
              <p className="text-xs font-mono text-[#52524E] tracking-wide mb-4">
                Chrome MV3 Accessibility Gap-Filler · Suggested Labels via Gemini Vision
              </p>
              <h1 className="text-[clamp(2.25rem,4vw,3.5rem)] font-medium leading-[1.08] tracking-[-0.025em] text-[#191919] text-balance mb-6">
                Give unlabeled web controls a voice.
              </h1>
              <p className="text-base leading-[1.65] text-[#52524E] max-w-[54ch] mb-6">
                When a storefront or dashboard ships icon-only buttons without accessible names, a
                screen reader announces only{' '}
                <span className="font-mono text-[#191919] text-sm">
                  &ldquo;button, button, link, edit.&rdquo;
                </span>{' '}
                Relabel detects unlabeled interactive controls, asks Gemini vision what they do
                using Set-of-Marks, and writes concise suggested ARIA labels back into the page so
                your own screen reader can announce them.
              </p>
              <p className="text-sm leading-[1.6] text-[#52524E] max-w-[54ch] mb-8">
                Relabel is a gap-filler. It only acts on controls with no meaningful accessible
                name, never overrides labels a site author provided, and supplements NVDA, JAWS,
                VoiceOver, and TalkBack without replacing them.
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-6 pt-2">
              <button
                type="button"
                onClick={onOpenDemo}
                className="inline-flex items-center gap-2.5 min-h-[44px] px-6 py-2.5 bg-[#C2410C] hover:bg-[#9A3412] text-white text-sm font-medium rounded-[2px] transition-colors duration-150 whitespace-nowrap shrink-0 cursor-pointer"
              >
                Launch Interactive Demo
                <ArrowRight className="w-4 h-4" aria-hidden="true" />
              </button>
              <button
                type="button"
                onClick={onOpenDeck}
                className="inline-flex items-center gap-1.5 min-h-[44px] px-1 text-sm font-medium text-[#191919] underline underline-offset-4 decoration-[#B8B4AA] hover:decoration-[#191919] transition-colors duration-150 whitespace-nowrap shrink-0 cursor-pointer"
              >
                View 12-Slide Pitch Deck &amp; Export PPTX
              </button>
            </div>
          </div>

          {/* Right: Braun-style Diagrammatic Specimen View */}
          <div className="lg:col-span-6 flex">
            <div className="w-full bg-[#FFFFFF] border border-[#D4D1CA] rounded-[2px] specimen-grid p-6 flex flex-col justify-between">
              <div className="flex items-center justify-between border-b border-[#D4D1CA] pb-3 mb-5">
                <span className="font-mono text-xs text-[#191919] font-medium">
                  Fig. 01 — Set-of-Marks Grounding Pipeline
                </span>
                <span className="font-mono text-xs text-[#52524E] tabular-nums">
                  4 Stages · &lt;= 4.0 s
                </span>
              </div>

              <svg
                viewBox="0 0 520 310"
                role="img"
                aria-label="Technical diagram showing an unlabeled icon button passing through DOM scanning, Set-of-Marks numbered bounding box 5, Gemini Vision structured JSON output, and reversible ARIA injection resulting in Caution, Place order."
                className="w-full h-auto"
              >
                {/* Stage 1: Raw Unlabeled DOM */}
                <rect x="12" y="14" width="224" height="106" fill="#F5F4F0" stroke="#D4D1CA" strokeWidth="1" />
                <text x="24" y="34" fontFamily="IBM Plex Mono, monospace" fontSize="10" fill="#52524E">
                  01. BEFORE RELABEL (DOM)
                </text>
                <rect x="24" y="46" width="128" height="34" fill="#FFFFFF" stroke="#191919" strokeWidth="1" />
                {/* Credit card icon silhouette */}
                <rect x="38" y="56" width="22" height="14" rx="1" fill="none" stroke="#191919" strokeWidth="1.5" />
                <line x1="38" y1="61" x2="60" y2="61" stroke="#191919" strokeWidth="1.5" />
                <text x="72" y="67" fontFamily="IBM Plex Mono, monospace" fontSize="11" fill="#52524E">
                  $84.00
                </text>
                <text x="24" y="102" fontFamily="IBM Plex Mono, monospace" fontSize="10.5" fill="#991B1B">
                  NVDA reads: &quot;button&quot;
                </text>

                {/* Arrow 1 -> 2 */}
                <line x1="236" y1="67" x2="276" y2="67" stroke="#191919" strokeWidth="1.2" />
                <polygon points="276,63 284,67 276,71" fill="#191919" />

                {/* Stage 2: Set-of-Marks */}
                <rect x="284" y="14" width="224" height="106" fill="#FFFFFF" stroke="#D4D1CA" strokeWidth="1" />
                <text x="296" y="34" fontFamily="IBM Plex Mono, monospace" fontSize="10" fill="#52524E">
                  02. SET-OF-MARKS + REDACTION
                </text>
                <rect x="296" y="54" width="134" height="36" fill="#ECEAE4" stroke="#E96A26" strokeWidth="2" />
                <rect x="296" y="38" width="20" height="16" fill="#C2410C" />
                <text x="303" y="50" fontFamily="IBM Plex Mono, monospace" fontSize="10.5" fill="#FFFFFF" fontWeight="600">
                  5
                </text>
                <rect x="310" y="65" width="22" height="14" rx="1" fill="none" stroke="#191919" strokeWidth="1.5" />
                <line x1="310" y1="70" x2="332" y2="70" stroke="#191919" strokeWidth="1.5" />
                <text x="342" y="76" fontFamily="IBM Plex Mono, monospace" fontSize="11" fill="#191919">
                  $84.00
                </text>
                <rect x="440" y="54" width="56" height="36" fill="#191919" />
                <text x="446" y="75" fontFamily="IBM Plex Mono, monospace" fontSize="8" fill="#F5F4F0">
                  REDACTED
                </text>
                <text x="296" y="106" fontFamily="IBM Plex Mono, monospace" fontSize="10" fill="#52524E">
                  Card field blacked out before send
                </text>

                {/* Arrow 2 -> 3 */}
                <line x1="396" y1="120" x2="396" y2="150" stroke="#191919" strokeWidth="1.2" />
                <polygon points="392,150 396,158 400,150" fill="#191919" />

                {/* Stage 3: Gemini Vision Structured JSON */}
                <rect x="284" y="158" width="224" height="136" fill="#F5F4F0" stroke="#D4D1CA" strokeWidth="1" />
                <text x="296" y="178" fontFamily="IBM Plex Mono, monospace" fontSize="10" fill="#52524E">
                  03. GEMINI VISION + GUARDRAIL
                </text>
                <text x="296" y="198" fontFamily="IBM Plex Mono, monospace" fontSize="10.5" fill="#191919">
                  {`{ "id": 5,`}
                </text>
                <text x="296" y="214" fontFamily="IBM Plex Mono, monospace" fontSize="10.5" fill="#191919">
                  {`  "label": "Place order",`}
                </text>
                <text x="296" y="230" fontFamily="IBM Plex Mono, monospace" fontSize="10.5" fill="#991B1B">
                  {`  "risk": "high",`}
                </text>
                <text x="296" y="246" fontFamily="IBM Plex Mono, monospace" fontSize="10.5" fill="#191919">
                  {`  "confidence_band": "high"`}
                </text>
                <text x="296" y="262" fontFamily="IBM Plex Mono, monospace" fontSize="10.5" fill="#191919">
                  {`}`}
                </text>
                <text x="296" y="282" fontFamily="IBM Plex Mono, monospace" fontSize="9.5" fill="#52524E">
                  Schema validated · Zero retention
                </text>

                {/* Arrow 3 -> 4 */}
                <line x1="284" y1="226" x2="244" y2="226" stroke="#191919" strokeWidth="1.2" />
                <polygon points="244,222 236,226 244,230" fill="#191919" />

                {/* Stage 4: ARIA Injection */}
                <rect x="12" y="158" width="224" height="136" fill="#FFFFFF" stroke="#191919" strokeWidth="1.5" />
                <text x="24" y="178" fontFamily="IBM Plex Mono, monospace" fontSize="10" fill="#C2410C" fontWeight="600">
                  04. AFTER RELABEL (ARIA)
                </text>
                <text x="24" y="200" fontFamily="IBM Plex Mono, monospace" fontSize="10" fill="#52524E">
                  aria-label=&quot;Caution, Place order&quot;
                </text>
                <text x="24" y="216" fontFamily="IBM Plex Mono, monospace" fontSize="10" fill="#52524E">
                  data-relabel=&quot;1&quot;
                </text>
                <rect x="24" y="230" width="200" height="48" fill="#FEF2F2" stroke="#DC2626" strokeWidth="1" />
                <text x="34" y="250" fontFamily="DM Sans, sans-serif" fontSize="11.5" fontWeight="600" fill="#991B1B">
                  NVDA reads:
                </text>
                <text x="34" y="267" fontFamily="IBM Plex Mono, monospace" fontSize="10.5" fill="#191919">
                  &quot;Caution, Place order, button&quot;
                </text>
              </svg>

              <div className="flex flex-wrap items-center justify-between gap-2 border-t border-[#D4D1CA] pt-3 mt-4 text-xs text-[#52524E]">
                <span>Reversible via WeakMap Undo</span>
                <span className="font-mono">Shortcut: Alt+Shift+L</span>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Full-width Verified Accessibility Statistics Strip */}
      <section
        aria-labelledby="webaim-stats-heading"
        className="border-y border-[#D4D1CA] bg-[#ECEAE4]"
      >
        <div className="max-w-[1200px] mx-auto px-6 py-10">
          <div className="flex flex-col sm:flex-row sm:items-baseline justify-between gap-2 mb-6">
            <h2
              id="webaim-stats-heading"
              className="text-sm font-medium text-[#191919]"
            >
              Documented scale of unlabeled web controls
            </h2>
            <p className="text-xs font-mono text-[#52524E]">
              Source: WebAIM Million 2025 (1,000,000 top home pages audited)
            </p>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-6">
            {WEBAIM_2025_STATS.map((item) => (
              <div
                key={item.label}
                className="bg-[#F5F4F0] border border-[#D4D1CA] rounded-[2px] p-4 flex flex-col justify-between"
              >
                <p className="font-mono text-2xl font-medium text-[#191919] tabular-nums mb-2">
                  {item.metric}
                </p>
                <div>
                  <p className="text-sm font-medium text-[#191919] leading-snug mb-1">
                    {item.label}
                  </p>
                  <p className="text-xs text-[#52524E] leading-relaxed">{item.detail}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* 01-04 How Relabel Works (Asymmetric Architectural Grid) */}
      <section className="max-w-[1200px] mx-auto px-6 py-16">
        <div className="max-w-2xl mb-10">
          <p className="font-mono text-xs text-[#52524E] mb-2">Mechanism</p>
          <h2 className="text-2xl sm:text-3xl font-medium tracking-[-0.02em] text-[#191919] text-balance mb-3">
            Four deterministic stages turn pixels into accessible names.
          </h2>
          <p className="text-sm text-[#52524E] leading-relaxed">
            Instead of asking a vision model to guess pixel coordinates, Relabel marks unlabeled
            DOM elements with numbered boxes so Gemini describes specific controls by ID.
          </p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          {PIPELINE_STEPS.map((step) => (
            <article
              key={step.index}
              className={`${step.span} bg-[#FFFFFF] border border-[#D4D1CA] rounded-[2px] p-6 flex flex-col justify-between`}
            >
              <div>
                <div className="flex items-baseline justify-between gap-4 border-b border-[#D4D1CA] pb-3 mb-4">
                  <h3 className="text-lg font-medium text-[#191919]">
                    <span className="font-mono text-[#C2410C] mr-2 tabular-nums">
                      {step.index}.
                    </span>
                    {step.title}
                  </h3>
                </div>
                <p className="text-sm text-[#52524E] leading-[1.65] mb-5">{step.summary}</p>
              </div>
              <p className="font-mono text-xs text-[#52524E] pt-3 border-t border-[#ECEAE4]">
                {step.detail}
              </p>
            </article>
          ))}
        </div>
      </section>

      {/* Safety & Privacy + Honest Limitations Split */}
      <section className="border-t border-[#D4D1CA] bg-[#FFFFFF]">
        <div className="max-w-[1200px] mx-auto px-6 py-16">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10">
            <div className="lg:col-span-6">
              <p className="font-mono text-xs text-[#52524E] mb-2">Safety &amp; Privacy</p>
              <h2 className="text-2xl font-medium tracking-[-0.02em] text-[#191919] mb-4">
                Built for distrusted pages and high-stakes controls.
              </h2>
              <p className="text-sm text-[#52524E] leading-relaxed mb-6">
                Relabel treats every page string and screenshot region as potentially sensitive or
                adversarial. No screenshot is captured automatically on page load.
              </p>

              <ul className="space-y-4">
                <li className="flex items-start gap-3">
                  <Check className="w-4 h-4 text-[#191919] shrink-0 mt-1" aria-hidden="true" />
                  <div className="text-sm text-[#191919]">
                    <span className="font-medium">Hard-blocked sensitive sites:</span>{' '}
                    <span className="text-[#52524E]">
                      Banking, healthcare portals, password managers, webmail, government portals,
                      and browser internal pages are refused before capture.
                    </span>
                  </div>
                </li>
                <li className="flex items-start gap-3">
                  <Check className="w-4 h-4 text-[#191919] shrink-0 mt-1" aria-hidden="true" />
                  <div className="text-sm text-[#191919]">
                    <span className="font-medium">Client-side pixel blackout redaction:</span>{' '}
                    <span className="text-[#52524E]">
                      Password, credit card, OTP, and non-empty inputs are painted solid black on
                      the outgoing canvas and excluded from DOM text payloads.
                    </span>
                  </div>
                </li>
                <li className="flex items-start gap-3">
                  <Check className="w-4 h-4 text-[#191919] shrink-0 mt-1" aria-hidden="true" />
                  <div className="text-sm text-[#191919]">
                    <span className="font-medium">Dual high-risk warning enforcement:</span>{' '}
                    <span className="text-[#52524E]">
                      Destructive or financial controls always carry the{' '}
                      <span className="font-mono text-xs text-[#991B1B]">Caution, </span> prefix
                      using the maximum of model risk and local DOM heuristics.
                    </span>
                  </div>
                </li>
                <li className="flex items-start gap-3">
                  <Check className="w-4 h-4 text-[#191919] shrink-0 mt-1" aria-hidden="true" />
                  <div className="text-sm text-[#191919]">
                    <span className="font-medium">Zero-retention proxy:</span>{' '}
                    <span className="text-[#52524E]">
                      Images and page text are never written to disk or logs. API keys never exist
                      in browser extension bundles.
                    </span>
                  </div>
                </li>
              </ul>

              <div className="mt-6">
                <button
                  type="button"
                  onClick={onOpenSafety}
                  className="inline-flex items-center gap-2 min-h-[40px] px-4 py-2 border border-[#191919] text-[#191919] hover:bg-[#191919] hover:text-white text-xs font-medium rounded-[2px] transition-colors duration-150 whitespace-nowrap cursor-pointer"
                >
                  Test Privacy Blocklist &amp; Architecture
                  <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
                </button>
              </div>
            </div>

            <div className="lg:col-span-6 bg-[#F5F4F0] border border-[#D4D1CA] rounded-[2px] p-6">
              <div className="flex items-center gap-2 border-b border-[#D4D1CA] pb-3 mb-5">
                <ShieldAlert className="w-4 h-4 text-[#C2410C]" aria-hidden="true" />
                <h3 className="text-base font-medium text-[#191919]">
                  Honesty Rules &amp; Explicit Limitations
                </h3>
              </div>
              <p className="text-sm text-[#52524E] leading-relaxed mb-5">
                Relabel never claims to &ldquo;fix accessibility&rdquo; or replace author-authored
                semantic HTML. All output is presented as{' '}
                <strong className="font-medium text-[#191919]">suggested labels</strong> with
                explicit confidence bands.
              </p>
              <ul className="space-y-3 text-sm text-[#52524E]">
                <li className="flex items-start gap-2.5">
                  <Minus className="w-4 h-4 text-[#52524E] shrink-0 mt-1" aria-hidden="true" />
                  <span>
                    <strong className="font-medium text-[#191919]">No silent guesses:</strong>{' '}
                    Low-confidence suggestions are left unlabeled by default and listed in the
                    report for review.
                  </span>
                </li>
                <li className="flex items-start gap-2.5">
                  <Minus className="w-4 h-4 text-[#52524E] shrink-0 mt-1" aria-hidden="true" />
                  <span>
                    <strong className="font-medium text-[#191919]">Never auto-activates:</strong>{' '}
                    Voice and typed navigation (&ldquo;go to cart&rdquo;) move keyboard focus only.
                    Relabel never clicks or submits forms.
                  </span>
                </li>
                <li className="flex items-start gap-2.5">
                  <Minus className="w-4 h-4 text-[#52524E] shrink-0 mt-1" aria-hidden="true" />
                  <span>
                    <strong className="font-medium text-[#191919]">Known DOM boundaries:</strong>{' '}
                    Canvas/WebGL apps, closed shadow roots, and cross-origin iframes cannot be
                    labeled via DOM attributes and are reported honestly as out of scope.
                  </span>
                </li>
                <li className="flex items-start gap-2.5">
                  <Minus className="w-4 h-4 text-[#52524E] shrink-0 mt-1" aria-hidden="true" />
                  <span>
                    <strong className="font-medium text-[#191919]">
                      Never hides demo cache:
                    </strong>{' '}
                    Pre-seeded demo fixtures are always labeled{' '}
                    <span className="font-mono text-xs text-[#191919]">demo_cache</span> and never
                    presented as live Gemini inference.
                  </span>
                </li>
              </ul>
            </div>
          </div>
        </div>
      </section>

      {/* Tabular Spec Listings (Braun signature move: first-class tabular specs) */}
      <section className="max-w-[1200px] mx-auto px-6 py-16">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
          <div className="lg:col-span-6">
            <p className="font-mono text-xs text-[#52524E] mb-2">Latency Specification</p>
            <h2 className="text-xl font-medium text-[#191919] mb-4">Performance Budgets</h2>
            <div className="bg-[#FFFFFF] border border-[#D4D1CA] rounded-[2px] overflow-x-auto">
              <table className="w-full text-left border-collapse text-sm">
                <thead>
                  <tr className="border-b border-[#D4D1CA] bg-[#ECEAE4]">
                    <th className="py-2.5 px-4 font-medium text-[#191919]">Stage</th>
                    <th className="py-2.5 px-4 font-medium text-[#191919] whitespace-nowrap">
                      Budget
                    </th>
                  </tr>
                </thead>
                <tbody>
                  {PERFORMANCE_BUDGET_ROWS.map((row) => (
                    <tr
                      key={row.stage}
                      className="border-b last:border-b-0 border-[#ECEAE4] align-top"
                    >
                      <td className="py-3 px-4">
                        <div className="font-medium text-[#191919]">{row.stage}</div>
                        <div className="text-xs text-[#52524E] mt-0.5">{row.technique}</div>
                      </td>
                      <td className="py-3 px-4 font-mono text-xs text-[#191919] tabular-nums whitespace-nowrap">
                        {row.budget}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>

          <div className="lg:col-span-6">
            <p className="font-mono text-xs text-[#52524E] mb-2">Verification Contract</p>
            <h2 className="text-xl font-medium text-[#191919] mb-4">
              Evaluation Targets (Measured via Eval Harness)
            </h2>
            <div className="bg-[#FFFFFF] border border-[#D4D1CA] rounded-[2px] overflow-x-auto">
              <table className="w-full text-left border-collapse text-sm">
                <thead>
                  <tr className="border-b border-[#D4D1CA] bg-[#ECEAE4]">
                    <th className="py-2.5 px-4 font-medium text-[#191919]">Metric</th>
                    <th className="py-2.5 px-4 font-medium text-[#191919] whitespace-nowrap">
                      Target
                    </th>
                  </tr>
                </thead>
                <tbody>
                  {SUCCESS_CRITERIA_ROWS.map((row) => (
                    <tr
                      key={row.metric}
                      className="border-b last:border-b-0 border-[#ECEAE4] align-top"
                    >
                      <td className="py-3 px-4">
                        <div className="font-medium text-[#191919]">{row.metric}</div>
                        <div className="text-xs text-[#52524E] mt-0.5">{row.verification}</div>
                      </td>
                      <td className="py-3 px-4 font-mono text-xs text-[#191919] tabular-nums whitespace-nowrap">
                        {row.target}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
