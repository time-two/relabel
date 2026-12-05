import { motion } from 'motion/react';
import { ArrowRight, Check, Minus, ShieldAlert } from 'lucide-react';
import {
  PERFORMANCE_BUDGET_ROWS,
  SUCCESS_CRITERIA_ROWS,
  WEBAIM_2025_STATS,
} from '../data/fixturesData';
import HeroPipelineMotion from './HeroPipelineMotion';

interface LandingViewProps {
  onOpenDemo: () => void;
  onOpenDeck: () => void;
  onOpenSafety: () => void;
}

const EASE = [0.22, 1, 0.36, 1] as const;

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
      {/* Hero Split with Controlled Subtle Violet Ambient Wash */}
      <section className="hero-ambient-violet border-b border-white/[0.08]">
        <div className="max-w-[1200px] mx-auto px-6 pt-12 pb-14 lg:pt-16 lg:pb-16">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-stretch">
            <motion.div
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.4, ease: EASE }}
              className="lg:col-span-6 flex flex-col justify-between"
            >
              <div>
                <p className="text-xs font-mono text-[#A78BFA] tracking-wide mb-4">
                  Chrome MV3 Accessibility Gap-Filler · Suggested Labels via Gemini Vision
                </p>
                <h1 className="text-[clamp(2.25rem,4vw,3.5rem)] font-semibold leading-[1.06] tracking-[-0.028em] text-[#F7F8F8] text-balance mb-6">
                  Give unlabeled web controls a voice.
                </h1>
                <p className="text-base leading-[1.65] text-[#A1A6B2] max-w-[54ch] mb-5">
                  When a storefront or dashboard ships icon-only buttons without accessible names,
                  a screen reader announces only{' '}
                  <code className="px-1.5 py-0.5 rounded-[4px] bg-[#1E1F25] text-[#A78BFA] text-sm">
                    &ldquo;button, button, link, edit.&rdquo;
                  </code>{' '}
                  Relabel detects unlabeled interactive controls, asks Gemini vision what they do
                  using Set-of-Marks, and writes concise suggested ARIA labels back into the page
                  so your own screen reader can announce them.
                </p>
                <p className="text-sm leading-[1.65] text-[#A1A6B2] max-w-[54ch] mb-8">
                  Relabel is a gap-filler. It only acts on controls with no meaningful accessible
                  name, never overrides labels a site author provided, and supplements NVDA, JAWS,
                  VoiceOver, and TalkBack without replacing them.
                </p>
              </div>

              <div className="flex flex-wrap items-center gap-6 pt-2">
                <button
                  type="button"
                  onClick={onOpenDemo}
                  className="inline-flex items-center gap-2.5 min-h-[44px] px-6 py-2.5 bg-[#6D28D9] hover:bg-[#5B21B6] text-white text-sm font-medium rounded-[6px] transition-colors duration-150 whitespace-nowrap shrink-0 cursor-pointer"
                >
                  Launch Interactive Demo
                  <ArrowRight className="w-4 h-4" aria-hidden="true" />
                </button>
                <button
                  type="button"
                  onClick={onOpenDeck}
                  className="inline-flex items-center gap-1.5 min-h-[44px] px-1 text-sm font-medium text-[#F7F8F8] underline underline-offset-4 decoration-white/30 hover:decoration-[#A78BFA] hover:text-[#A78BFA] transition-colors duration-150 whitespace-nowrap shrink-0 cursor-pointer"
                >
                  View 12-Slide Pitch Deck &amp; Export PPTX
                </button>
              </div>
            </motion.div>

            {/* Right: Interactive Animated Pipeline Motion Graphic */}
            <motion.div
              initial={{ opacity: 0, y: 14 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.45, delay: 0.08, ease: EASE }}
              className="lg:col-span-6 flex"
            >
              <HeroPipelineMotion />
            </motion.div>
          </div>
        </div>
      </section>

      {/* Full-width Verified Accessibility Statistics Strip */}
      <section
        aria-labelledby="webaim-stats-heading"
        className="border-b border-white/[0.08] bg-[#111216]"
      >
        <div className="max-w-[1200px] mx-auto px-6 py-10">
          <div className="flex flex-col sm:flex-row sm:items-baseline justify-between gap-2 mb-6">
            <h2
              id="webaim-stats-heading"
              className="text-sm font-medium text-[#F7F8F8]"
            >
              Documented scale of unlabeled web controls
            </h2>
            <p className="text-xs font-mono text-[#A1A6B2]">
              Source: WebAIM Million 2025 (1,000,000 top home pages audited)
            </p>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4">
            {WEBAIM_2025_STATS.map((item, idx) => (
              <motion.div
                key={item.label}
                initial={{ opacity: 0, y: 10 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, amount: 0.2 }}
                transition={{ duration: 0.35, delay: idx * 0.05, ease: EASE }}
                className="bg-[#16171C] border border-white/[0.08] hover:border-white/[0.16] rounded-[10px] p-4 flex flex-col justify-between transition-colors duration-150"
              >
                <p className="font-mono text-2xl font-medium text-[#A78BFA] tabular-nums mb-2">
                  {item.metric}
                </p>
                <div>
                  <p className="text-sm font-medium text-[#F7F8F8] leading-snug mb-1">
                    {item.label}
                  </p>
                  <p className="text-xs text-[#A1A6B2] leading-relaxed">{item.detail}</p>
                </div>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* 01-04 How Relabel Works (Asymmetric Architectural Grid) */}
      <section className="max-w-[1200px] mx-auto px-6 py-16">
        <div className="max-w-2xl mb-10">
          <p className="font-mono text-xs text-[#A78BFA] mb-2">Mechanism</p>
          <h2 className="text-2xl sm:text-3xl font-semibold tracking-[-0.02em] text-[#F7F8F8] text-balance mb-3">
            Four deterministic stages turn pixels into accessible names.
          </h2>
          <p className="text-sm text-[#A1A6B2] leading-relaxed">
            Instead of asking a vision model to guess pixel coordinates, Relabel marks unlabeled
            DOM elements with numbered boxes so Gemini describes specific controls by ID.
          </p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
          {PIPELINE_STEPS.map((step, idx) => (
            <motion.article
              key={step.index}
              initial={{ opacity: 0, y: 12 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 0.2 }}
              transition={{ duration: 0.35, delay: idx * 0.06, ease: EASE }}
              className={`${step.span} bg-[#16171C] border border-white/[0.08] hover:border-white/[0.16] rounded-[10px] p-6 flex flex-col justify-between transition-colors duration-150`}
            >
              <div>
                <div className="flex items-baseline justify-between gap-4 border-b border-white/[0.08] pb-3 mb-4">
                  <h3 className="text-lg font-medium text-[#F7F8F8]">
                    <span className="font-mono text-[#A78BFA] mr-2 tabular-nums">
                      {step.index}.
                    </span>
                    {step.title}
                  </h3>
                </div>
                <p className="text-sm text-[#A1A6B2] leading-[1.65] mb-5">{step.summary}</p>
              </div>
              <p className="font-mono text-xs text-[#A1A6B2] pt-3 border-t border-white/[0.06]">
                {step.detail}
              </p>
            </motion.article>
          ))}
        </div>
      </section>

      {/* Safety & Privacy + Honest Limitations Split */}
      <section className="border-y border-white/[0.08] bg-[#111216]">
        <div className="max-w-[1200px] mx-auto px-6 py-16">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10">
            <motion.div
              initial={{ opacity: 0, y: 12 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 0.2 }}
              transition={{ duration: 0.38, ease: EASE }}
              className="lg:col-span-6"
            >
              <p className="font-mono text-xs text-[#A78BFA] mb-2">Safety &amp; Privacy</p>
              <h2 className="text-2xl font-semibold tracking-[-0.02em] text-[#F7F8F8] mb-4">
                Built for distrusted pages and high-stakes controls.
              </h2>
              <p className="text-sm text-[#A1A6B2] leading-relaxed mb-6">
                Relabel treats every page string and screenshot region as potentially sensitive or
                adversarial. No screenshot is captured automatically on page load.
              </p>

              <ul className="space-y-4">
                <li className="flex items-start gap-3">
                  <Check className="w-4 h-4 text-[#A78BFA] shrink-0 mt-1" aria-hidden="true" />
                  <div className="text-sm text-[#F7F8F8]">
                    <span className="font-medium">Hard-blocked sensitive sites:</span>{' '}
                    <span className="text-[#A1A6B2]">
                      Banking, healthcare portals, password managers, webmail, government portals,
                      and browser internal pages are refused before capture.
                    </span>
                  </div>
                </li>
                <li className="flex items-start gap-3">
                  <Check className="w-4 h-4 text-[#A78BFA] shrink-0 mt-1" aria-hidden="true" />
                  <div className="text-sm text-[#F7F8F8]">
                    <span className="font-medium">Client-side pixel blackout redaction:</span>{' '}
                    <span className="text-[#A1A6B2]">
                      Password, credit card, OTP, and non-empty inputs are painted solid black on
                      the outgoing canvas and excluded from DOM text payloads.
                    </span>
                  </div>
                </li>
                <li className="flex items-start gap-3">
                  <Check className="w-4 h-4 text-[#A78BFA] shrink-0 mt-1" aria-hidden="true" />
                  <div className="text-sm text-[#F7F8F8]">
                    <span className="font-medium">Dual high-risk warning enforcement:</span>{' '}
                    <span className="text-[#A1A6B2]">
                      Destructive or financial controls always carry the{' '}
                      <code className="px-1 py-0.5 rounded-[4px] bg-[#2A1215] text-[#FCA5A5] text-xs">
                        Caution,
                      </code>{' '}
                      prefix using the maximum of model risk and local DOM heuristics.
                    </span>
                  </div>
                </li>
                <li className="flex items-start gap-3">
                  <Check className="w-4 h-4 text-[#A78BFA] shrink-0 mt-1" aria-hidden="true" />
                  <div className="text-sm text-[#F7F8F8]">
                    <span className="font-medium">Zero-retention proxy:</span>{' '}
                    <span className="text-[#A1A6B2]">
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
                  className="inline-flex items-center gap-2 min-h-[40px] px-4 py-2 border border-white/[0.16] bg-[#16171C] hover:bg-[#1E1F25] text-[#F7F8F8] text-xs font-medium rounded-[6px] transition-colors duration-150 whitespace-nowrap cursor-pointer"
                >
                  Test Privacy Blocklist &amp; Architecture
                  <ArrowRight className="w-3.5 h-3.5 text-[#A78BFA]" aria-hidden="true" />
                </button>
              </div>
            </motion.div>

            <motion.div
              initial={{ opacity: 0, y: 12 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 0.2 }}
              transition={{ duration: 0.38, delay: 0.08, ease: EASE }}
              className="lg:col-span-6 bg-[#16171C] border border-white/[0.08] rounded-[10px] p-6"
            >
              <div className="flex items-center gap-2 border-b border-white/[0.08] pb-3 mb-5">
                <ShieldAlert className="w-4 h-4 text-[#A78BFA]" aria-hidden="true" />
                <h3 className="text-base font-medium text-[#F7F8F8]">
                  Honesty Rules &amp; Explicit Limitations
                </h3>
              </div>
              <p className="text-sm text-[#A1A6B2] leading-relaxed mb-5">
                Relabel never claims to &ldquo;fix accessibility&rdquo; or replace author-authored
                semantic HTML. All output is presented as{' '}
                <strong className="font-medium text-[#F7F8F8]">suggested labels</strong> with
                explicit confidence bands.
              </p>
              <ul className="space-y-3 text-sm text-[#A1A6B2]">
                <li className="flex items-start gap-2.5">
                  <Minus className="w-4 h-4 text-[#A78BFA] shrink-0 mt-1" aria-hidden="true" />
                  <span>
                    <strong className="font-medium text-[#F7F8F8]">No silent guesses:</strong>{' '}
                    Low-confidence suggestions are left unlabeled by default and listed in the
                    report for review.
                  </span>
                </li>
                <li className="flex items-start gap-2.5">
                  <Minus className="w-4 h-4 text-[#A78BFA] shrink-0 mt-1" aria-hidden="true" />
                  <span>
                    <strong className="font-medium text-[#F7F8F8]">Never auto-activates:</strong>{' '}
                    Voice and typed navigation (&ldquo;go to cart&rdquo;) move keyboard focus only.
                    Relabel never clicks or submits forms.
                  </span>
                </li>
                <li className="flex items-start gap-2.5">
                  <Minus className="w-4 h-4 text-[#A78BFA] shrink-0 mt-1" aria-hidden="true" />
                  <span>
                    <strong className="font-medium text-[#F7F8F8]">Known DOM boundaries:</strong>{' '}
                    Canvas/WebGL apps, closed shadow roots, and cross-origin iframes cannot be
                    labeled via DOM attributes and are reported honestly as out of scope.
                  </span>
                </li>
                <li className="flex items-start gap-2.5">
                  <Minus className="w-4 h-4 text-[#A78BFA] shrink-0 mt-1" aria-hidden="true" />
                  <span>
                    <strong className="font-medium text-[#F7F8F8]">
                      Never hides demo cache:
                    </strong>{' '}
                    Pre-seeded demo fixtures are always labeled{' '}
                    <code className="px-1 py-0.5 rounded-[4px] bg-[#1E1F25] text-[#A78BFA] text-xs">
                      demo_cache
                    </code>{' '}
                    and never presented as live Gemini inference.
                  </span>
                </li>
              </ul>
            </motion.div>
          </div>
        </div>
      </section>

      {/* Tabular Spec Listings */}
      <section className="max-w-[1200px] mx-auto px-6 py-16">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
          <div className="lg:col-span-6">
            <p className="font-mono text-xs text-[#A78BFA] mb-2">Latency Specification</p>
            <h2 className="text-xl font-semibold text-[#F7F8F8] mb-4">Performance Budgets</h2>
            <div className="bg-[#16171C] border border-white/[0.08] rounded-[10px] overflow-x-auto">
              <table className="w-full text-left border-collapse text-sm">
                <thead>
                  <tr className="border-b border-white/[0.08] bg-[#1E1F25]">
                    <th className="py-2.5 px-4 font-medium text-[#F7F8F8]">Stage</th>
                    <th className="py-2.5 px-4 font-medium text-[#F7F8F8] whitespace-nowrap">
                      Budget
                    </th>
                  </tr>
                </thead>
                <tbody>
                  {PERFORMANCE_BUDGET_ROWS.map((row) => (
                    <tr
                      key={row.stage}
                      className="border-b last:border-b-0 border-white/[0.06] align-top"
                    >
                      <td className="py-3 px-4">
                        <div className="font-medium text-[#F7F8F8]">{row.stage}</div>
                        <div className="text-xs text-[#A1A6B2] mt-0.5">{row.technique}</div>
                      </td>
                      <td className="py-3 px-4 font-mono text-xs text-[#A78BFA] tabular-nums whitespace-nowrap">
                        {row.budget}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>

          <div className="lg:col-span-6">
            <p className="font-mono text-xs text-[#A78BFA] mb-2">Verification Contract</p>
            <h2 className="text-xl font-semibold text-[#F7F8F8] mb-4">
              Evaluation Targets (Measured via Eval Harness)
            </h2>
            <div className="bg-[#16171C] border border-white/[0.08] rounded-[10px] overflow-x-auto">
              <table className="w-full text-left border-collapse text-sm">
                <thead>
                  <tr className="border-b border-white/[0.08] bg-[#1E1F25]">
                    <th className="py-2.5 px-4 font-medium text-[#F7F8F8]">Metric</th>
                    <th className="py-2.5 px-4 font-medium text-[#F7F8F8] whitespace-nowrap">
                      Target
                    </th>
                  </tr>
                </thead>
                <tbody>
                  {SUCCESS_CRITERIA_ROWS.map((row) => (
                    <tr
                      key={row.metric}
                      className="border-b last:border-b-0 border-white/[0.06] align-top"
                    >
                      <td className="py-3 px-4">
                        <div className="font-medium text-[#F7F8F8]">{row.metric}</div>
                        <div className="text-xs text-[#A1A6B2] mt-0.5">{row.verification}</div>
                      </td>
                      <td className="py-3 px-4 font-mono text-xs text-[#A78BFA] tabular-nums whitespace-nowrap">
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
