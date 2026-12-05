import { useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { AlertTriangle, CheckCircle2, Lock, Plus, ShieldBan, Trash2 } from 'lucide-react';
import { evaluateUrlPrivacy } from '../lib/relabelEngine';

const EASE = [0.22, 1, 0.36, 1] as const;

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
      <div className="border-b border-white/[0.08] pb-6 max-w-3xl">
        <p className="font-mono text-xs text-[#A78BFA] mb-2">
          Section 4, 8, 10 &amp; 11 · Engineering Architecture &amp; Privacy Guardrails
        </p>
        <h1 className="text-2xl sm:text-3xl font-semibold tracking-[-0.02em] text-[#F7F8F8] mb-3">
          Privacy Policy, System Architecture &amp; Chrome MV3 Contract
        </h1>
        <p className="text-sm text-[#A1A6B2] leading-relaxed">
          Relabel sends the visible portion of the current tab (annotated and redacted) to
          Google&apos;s Gemini API through a zero-retention proxy strictly after explicit user
          consent and an explicit user gesture. Sensitive domains are hard-blocked client-side
          before any pixels are captured.
        </p>
      </div>

      {/* Interactive Privacy & Blocklist Tester */}
      <section aria-labelledby="privacy-sim-heading" className="grid grid-cols-1 lg:grid-cols-12 gap-8">
        <div className="lg:col-span-7 bg-[#16171C] border border-white/[0.08] rounded-[12px] p-6 space-y-5">
          <div>
            <h2 id="privacy-sim-heading" className="text-lg font-medium text-[#F7F8F8] mb-1">
              Interactive Sensitive-Site &amp; Blocklist Evaluator
            </h2>
            <p className="text-xs text-[#A1A6B2]">
              Test how Relabel classifies URLs and sensitive form heuristics before invoking{' '}
              <code className="px-1 py-0.5 rounded-[4px] bg-[#1E1F25] text-[#A78BFA]">
                chrome.tabs.captureVisibleTab
              </code>
              .
            </p>
          </div>

          <div className="space-y-3">
            <label htmlFor="privacy-url-input" className="block text-xs font-medium text-[#F7F8F8]">
              Target Page URL
            </label>
            <input
              id="privacy-url-input"
              type="text"
              value={testUrl}
              onChange={(e) => setTestUrl(e.target.value)}
              className="w-full h-11 px-3.5 bg-[#111216] border border-white/[0.1] font-mono text-xs text-[#F7F8F8] rounded-[6px]"
            />

            <label className="flex items-center gap-2.5 text-xs text-[#F7F8F8] cursor-pointer">
              <input
                type="checkbox"
                checked={hasSensitiveField}
                onChange={(e) => setHasSensitiveField(e.target.checked)}
                className="w-4 h-4 accent-[#7C3AED]"
              />
              <span>
                Page contains visible password, credit card (<code>cc-number</code> /{' '}
                <code>cc-csc</code>), or <code>one-time-code</code> input
              </span>
            </label>
          </div>

          <div className="flex flex-wrap gap-1.5">
            {QUICK_TEST_URLS.map((preset) => (
              <button
                key={preset.label}
                type="button"
                onClick={() => {
                  setTestUrl(preset.url);
                  setHasSensitiveField(preset.sensitive);
                }}
                className="min-h-[34px] px-2.5 bg-[#1E1F25] hover:bg-[#26272E] border border-white/[0.08] text-xs font-mono text-[#F7F8F8] rounded-[6px] cursor-pointer"
              >
                {preset.label}
              </button>
            ))}
          </div>

          <AnimatePresence mode="wait">
            <motion.div
              key={`${decision.status}:${decision.category}`}
              initial={{ opacity: 0, y: 6 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -4 }}
              transition={{ duration: 0.2, ease: EASE }}
              role="status"
              aria-live="polite"
              className={`p-4 border rounded-[8px] ${
                decision.status === 'blocked_domain'
                  ? 'bg-[#2A1215] border-[#EF4444]/45'
                  : decision.status === 'dom_only_recommended'
                    ? 'bg-[#261E0F] border-[#F59E0B]/40'
                    : 'bg-[#0D231C] border-[#10B981]/40'
              }`}
            >
              <div className="flex items-center gap-2 mb-1.5">
                {decision.status === 'blocked_domain' ? (
                  <ShieldBan className="w-4 h-4 text-[#FCA5A5]" aria-hidden="true" />
                ) : decision.status === 'dom_only_recommended' ? (
                  <AlertTriangle className="w-4 h-4 text-[#FCD34D]" aria-hidden="true" />
                ) : (
                  <CheckCircle2 className="w-4 h-4 text-[#6EE7B7]" aria-hidden="true" />
                )}
                <span className="text-sm font-medium text-[#F7F8F8]">{decision.category}</span>
              </div>
              <p className="text-xs text-[#F7F8F8]/90 leading-relaxed mb-2">{decision.reason}</p>
              <p className="font-mono text-xs font-medium text-[#A1A6B2]">
                Action: {decision.action}
              </p>
            </motion.div>
          </AnimatePresence>
        </div>

        {/* User-Editable Blocklist Panel */}
        <div className="lg:col-span-5 bg-[#16171C] border border-white/[0.08] rounded-[12px] p-6 flex flex-col justify-between">
          <div>
            <div className="flex items-center gap-2 border-b border-white/[0.08] pb-3 mb-4">
              <Lock className="w-4 h-4 text-[#A78BFA]" aria-hidden="true" />
              <h2 className="text-base font-medium text-[#F7F8F8]">
                User Blocklist (&ldquo;Never on this site&rdquo;)
              </h2>
            </div>
            <p className="text-xs text-[#A1A6B2] leading-relaxed mb-4">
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
                className="flex-1 min-h-[38px] px-3 bg-[#111216] border border-white/[0.1] font-mono text-xs text-[#F7F8F8] placeholder:text-[#A1A6B2] rounded-[6px]"
              />
              <button
                type="submit"
                className="inline-flex items-center gap-1 min-h-[38px] px-3.5 bg-[#6D28D9] hover:bg-[#5B21B6] text-white text-xs font-medium rounded-[6px] cursor-pointer"
              >
                <Plus className="w-3.5 h-3.5" aria-hidden="true" />
                Block
              </button>
            </form>

            <ul className="divide-y divide-white/[0.06] border border-white/[0.08] rounded-[8px] overflow-hidden">
              {customBlocklist.map((entry) => (
                <li
                  key={entry}
                  className="px-3 py-2 bg-[#111216] flex items-center justify-between text-xs font-mono text-[#F7F8F8]"
                >
                  <span>{entry}</span>
                  <button
                    type="button"
                    aria-label={`Remove ${entry} from blocklist`}
                    onClick={() => removeBlockEntry(entry)}
                    className="p-1.5 text-[#A1A6B2] hover:text-[#FCA5A5] cursor-pointer"
                  >
                    <Trash2 className="w-3.5 h-3.5" aria-hidden="true" />
                  </button>
                </li>
              ))}
            </ul>
          </div>

          <p className="mt-5 pt-3 border-t border-white/[0.08] font-mono text-[11px] text-[#A1A6B2]">
            No retention · Proxy logs contain request_id, latency_ms, element_count, and HTTP
            status only.
          </p>
        </div>
      </section>

      {/* Animated Orthographic System Architecture Diagram */}
      <section
        aria-labelledby="arch-diagram-heading"
        className="bg-[#16171C] border border-white/[0.08] rounded-[12px] p-6"
      >
        <div className="flex flex-wrap items-baseline justify-between gap-2 border-b border-white/[0.08] pb-3 mb-6">
          <h2 id="arch-diagram-heading" className="text-lg font-medium text-[#F7F8F8]">
            System Architecture (Chrome MV3 + Ephemeral-Token Proxy)
          </h2>
          <span className="font-mono text-xs text-[#A78BFA]">
            Zero API keys in browser bundle · Strict CSP · Closed Shadow Root overlay
          </span>
        </div>

        <div className="specimen-grid-dark bg-[#111216] border border-white/[0.08] rounded-[10px] p-4 overflow-x-auto">
          <svg
            viewBox="0 0 960 270"
            role="img"
            aria-label="Animated system architecture diagram: Chrome MV3 Content Script and Side Panel communicate with the Service Worker, which authenticates via an ephemeral session token to the zero-retention Backend Proxy, which calls Gemini Vision with strict JSON schema validation."
            className="w-full min-w-[720px] h-auto"
          >
            {/* Box 1: Content Script */}
            <rect x="16" y="24" width="230" height="220" rx="8" fill="#16171C" stroke="rgba(255,255,255,0.14)" strokeWidth="1" />
            <rect x="16" y="24" width="230" height="32" rx="8" fill="#1E1F25" />
            <text x="28" y="44" fontFamily="IBM Plex Mono, monospace" fontSize="11" fontWeight="600" fill="#A78BFA">
              01. CONTENT SCRIPT (PER TAB)
            </text>
            <text x="28" y="78" fontFamily="DM Sans, sans-serif" fontSize="12" fill="#F7F8F8">
              • DOM scanner + W3C AccName
            </text>
            <text x="28" y="102" fontFamily="DM Sans, sans-serif" fontSize="12" fill="#F7F8F8">
              • Pixel blackout redaction
            </text>
            <text x="28" y="126" fontFamily="DM Sans, sans-serif" fontSize="12" fill="#F7F8F8">
              • Set-of-Marks numbering
            </text>
            <text x="28" y="150" fontFamily="DM Sans, sans-serif" fontSize="12" fill="#F7F8F8">
              • ARIA injector + WeakMap Undo
            </text>
            <text x="28" y="174" fontFamily="DM Sans, sans-serif" fontSize="12" fill="#F7F8F8">
              • Bounded MutationObserver
            </text>
            <text x="28" y="200" fontFamily="DM Sans, sans-serif" fontSize="12" fill="#A1A6B2">
              • Closed Shadow DOM overlay
            </text>
            <text x="28" y="226" fontFamily="IBM Plex Mono, monospace" fontSize="10" fill="#FCA5A5">
              Never reads input.value / passwords
            </text>

            {/* Animated Signal Connector 1 -> 2 */}
            <line x1="246" y1="134" x2="294" y2="134" stroke="rgba(167,139,250,0.45)" strokeWidth="1.5" />
            <motion.circle
              cy="134"
              r="3.5"
              fill="#A78BFA"
              initial={{ cx: 248 }}
              animate={{ cx: 292 }}
              transition={{ duration: 1.4, repeat: Infinity, ease: 'linear' }}
            />

            {/* Box 2: Service Worker */}
            <rect x="294" y="24" width="210" height="220" rx="8" fill="#16171C" stroke="rgba(255,255,255,0.14)" strokeWidth="1" />
            <rect x="294" y="24" width="210" height="32" rx="8" fill="#1E1F25" />
            <text x="306" y="44" fontFamily="IBM Plex Mono, monospace" fontSize="11" fontWeight="600" fill="#A78BFA">
              02. MV3 SERVICE WORKER
            </text>
            <text x="306" y="78" fontFamily="DM Sans, sans-serif" fontSize="12" fill="#F7F8F8">
              • captureVisibleTab (activeTab)
            </text>
            <text x="306" y="102" fontFamily="DM Sans, sans-serif" fontSize="12" fill="#F7F8F8">
              • Domain blocklist gate
            </text>
            <text x="306" y="126" fontFamily="DM Sans, sans-serif" fontSize="12" fill="#F7F8F8">
              • Fingerprint cache (24h TTL)
            </text>
            <text x="306" y="150" fontFamily="DM Sans, sans-serif" fontSize="12" fill="#F7F8F8">
              • Ephemeral token client
            </text>
            <text x="306" y="174" fontFamily="DM Sans, sans-serif" fontSize="12" fill="#F7F8F8">
              • Side Panel &amp; Read-Aloud
            </text>
            <text x="306" y="226" fontFamily="IBM Plex Mono, monospace" fontSize="10" fill="#A1A6B2">
              Zod message validation
            </text>

            {/* Animated Signal Connector 2 -> 3 */}
            <line x1="504" y1="134" x2="552" y2="134" stroke="rgba(167,139,250,0.65)" strokeWidth="1.5" />
            <text x="510" y="118" fontFamily="IBM Plex Mono, monospace" fontSize="9.5" fill="#A78BFA">
              HTTPS
            </text>
            <motion.circle
              cy="134"
              r="3.5"
              fill="#A78BFA"
              initial={{ cx: 506 }}
              animate={{ cx: 550 }}
              transition={{ duration: 1.4, delay: 0.45, repeat: Infinity, ease: 'linear' }}
            />

            {/* Box 3: Backend Proxy */}
            <rect x="552" y="24" width="200" height="220" rx="8" fill="#1E1F25" stroke="rgba(167,139,250,0.4)" strokeWidth="1.2" />
            <rect x="552" y="24" width="200" height="32" rx="8" fill="#6D28D9" />
            <text x="564" y="44" fontFamily="IBM Plex Mono, monospace" fontSize="11" fontWeight="600" fill="#FFFFFF">
              03. BACKEND PROXY
            </text>
            <text x="564" y="78" fontFamily="DM Sans, sans-serif" fontSize="12" fill="#F7F8F8">
              • POST /api/v1/session
            </text>
            <text x="564" y="102" fontFamily="DM Sans, sans-serif" fontSize="12" fill="#F7F8F8">
              • POST /api/v1/label
            </text>
            <text x="564" y="126" fontFamily="DM Sans, sans-serif" fontSize="12" fill="#F7F8F8">
              • Per-install &amp; IP rate limit
            </text>
            <text x="564" y="150" fontFamily="DM Sans, sans-serif" fontSize="12" fill="#F7F8F8">
              • Injection denylist + risk max()
            </text>
            <text x="564" y="174" fontFamily="DM Sans, sans-serif" fontSize="12" fill="#F7F8F8">
              • Zero image/text retention
            </text>
            <text x="564" y="226" fontFamily="IBM Plex Mono, monospace" fontSize="10" fill="#6EE7B7">
              GEMINI_API_KEY in env only
            </text>

            {/* Animated Signal Connector 3 -> 4 */}
            <line x1="752" y1="134" x2="792" y2="134" stroke="rgba(167,139,250,0.65)" strokeWidth="1.5" />
            <motion.circle
              cy="134"
              r="3.5"
              fill="#6EE7B7"
              initial={{ cx: 754 }}
              animate={{ cx: 790 }}
              transition={{ duration: 1.4, delay: 0.9, repeat: Infinity, ease: 'linear' }}
            />

            {/* Box 4: Gemini Vision */}
            <rect x="792" y="48" width="152" height="172" rx="8" fill="#16171C" stroke="#A78BFA" strokeWidth="1.2" />
            <rect x="792" y="48" width="152" height="32" rx="8" fill="#6D28D9" />
            <text x="804" y="68" fontFamily="IBM Plex Mono, monospace" fontSize="11" fontWeight="600" fill="#FFFFFF">
              04. GEMINI VISION
            </text>
            <text x="804" y="102" fontFamily="DM Sans, sans-serif" fontSize="12" fill="#F7F8F8">
              • Annotated JPEG
            </text>
            <text x="804" y="124" fontFamily="DM Sans, sans-serif" fontSize="12" fill="#F7F8F8">
              • DOM JSON context
            </text>
            <text x="804" y="146" fontFamily="DM Sans, sans-serif" fontSize="12" fill="#F7F8F8">
              • Structured Schema
            </text>
            <text x="804" y="168" fontFamily="DM Sans, sans-serif" fontSize="12" fill="#F7F8F8">
              • ThinkingLevel.LOW
            </text>
            <text x="804" y="202" fontFamily="IBM Plex Mono, monospace" fontSize="10" fill="#A1A6B2">
              Env: GEMINI_MODEL
            </text>
          </svg>
        </div>
      </section>

      {/* Chrome MV3 Permissions Audit Table */}
      <section aria-labelledby="mv3-perms-heading">
        <div className="mb-4">
          <p className="font-mono text-xs text-[#A78BFA] mb-1">Least Privilege Manifest</p>
          <h2 id="mv3-perms-heading" className="text-xl font-semibold text-[#F7F8F8]">
            Chrome MV3 Permissions Justification
          </h2>
        </div>

        <div className="bg-[#16171C] border border-white/[0.08] rounded-[10px] overflow-x-auto">
          <table className="w-full text-left border-collapse text-sm">
            <thead>
              <tr className="border-b border-white/[0.08] bg-[#1E1F25]">
                <th className="py-3 px-4 font-medium text-[#F7F8F8]">Permission</th>
                <th className="py-3 px-4 font-medium text-[#F7F8F8]">Scope</th>
                <th className="py-3 px-4 font-medium text-[#F7F8F8]">Engineering Justification</th>
              </tr>
            </thead>
            <tbody>
              {MV3_PERMISSIONS.map((row) => (
                <tr key={row.permission} className="border-b last:border-b-0 border-white/[0.06] align-top">
                  <td className="py-3 px-4 font-mono text-xs font-medium text-[#A78BFA] whitespace-nowrap">
                    {row.permission}
                  </td>
                  <td className="py-3 px-4 text-xs text-[#F7F8F8] whitespace-nowrap">
                    {row.scope}
                  </td>
                  <td className="py-3 px-4 text-xs text-[#A1A6B2] leading-relaxed">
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
