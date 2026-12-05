import { useEffect, useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { CreditCard, Heart, Pause, Play, Search, ShieldAlert, ShoppingBag } from 'lucide-react';

const STAGES = [
  {
    id: 0,
    code: '01',
    name: 'DOM Scan',
    status: '3 unlabeled icon controls detected · 1 card input flagged sensitive',
    readerLine: 'NVDA before: "button, button, button"',
    isAfter: false,
  },
  {
    id: 1,
    code: '02',
    name: 'Set-of-Marks',
    status: 'Numbered violet reticles placed · Card field pixels redacted black',
    readerLine: 'Capture: 1280px JPEG · Redacted: 1 field',
    isAfter: false,
  },
  {
    id: 2,
    code: '03',
    name: 'Gemini Vision',
    status: 'Structured JSON schema validated · High-risk heuristic check active',
    readerLine: 'Schema: { id: 3, label: "Place order", risk: "high" }',
    isAfter: false,
  },
  {
    id: 3,
    code: '04',
    name: 'ARIA Injected',
    status: 'Reversible aria-label attributes live · WeakMap Undo armed',
    readerLine: 'NVDA after: "Caution, Place order, button"',
    isAfter: true,
  },
];

const EASE_LINEAR = [0.22, 1, 0.36, 1] as const;

export default function HeroPipelineMotion() {
  const [stage, setStage] = useState(0);
  const [paused, setPaused] = useState(false);

  useEffect(() => {
    if (paused) return;
    const timer = window.setInterval(() => {
      setStage((prev) => (prev + 1) % STAGES.length);
    }, 2800);
    return () => window.clearInterval(timer);
  }, [paused]);

  const current = STAGES[stage];
  const showReticles = stage >= 1;
  const showRedaction = stage >= 1;
  const showVisionBus = stage >= 2;
  const showLabels = stage === 3;

  return (
    <div className="w-full bg-[#111216] border border-white/[0.08] rounded-[12px] overflow-hidden flex flex-col justify-between shadow-[0_1px_2px_rgba(0,0,0,0.35)]">
      {/* Top Specimen Instrument Header */}
      <div className="px-5 py-3.5 border-b border-white/[0.08] bg-[#16171C] flex items-center justify-between gap-3">
        <div className="flex items-center gap-2.5 min-w-0">
          <span className="font-mono text-xs font-medium text-[#A78BFA] tabular-nums">
            {current.code} / 04
          </span>
          <span className="text-xs font-medium text-[#F7F8F8] truncate">
            Live Pipeline — {current.name}
          </span>
        </div>

        <div className="flex items-center gap-1.5 shrink-0">
          <div role="tablist" aria-label="Pipeline animation stages" className="flex items-center gap-1">
            {STAGES.map((s) => (
              <button
                key={s.id}
                type="button"
                role="tab"
                aria-selected={stage === s.id}
                aria-label={`Stage ${s.code}: ${s.name}`}
                onClick={() => {
                  setStage(s.id);
                  setPaused(true);
                }}
                className={`h-7 px-2 font-mono text-[11px] rounded-[6px] transition-colors cursor-pointer ${
                  stage === s.id
                    ? 'bg-[#6D28D9] text-white'
                    : 'bg-[#1E1F25] text-[#A1A6B2] hover:text-[#F7F8F8]'
                }`}
              >
                {s.code}
              </button>
            ))}
          </div>
          <button
            type="button"
            onClick={() => setPaused((p) => !p)}
            aria-label={paused ? 'Play pipeline motion graphic' : 'Pause pipeline motion graphic'}
            className="w-7 h-7 flex items-center justify-center rounded-[6px] border border-white/[0.1] bg-[#1E1F25] text-[#A1A6B2] hover:text-[#F7F8F8] transition-colors cursor-pointer"
          >
            {paused ? <Play className="w-3.5 h-3.5" aria-hidden="true" /> : <Pause className="w-3.5 h-3.5" aria-hidden="true" />}
          </button>
        </div>
      </div>

      {/* Main Animated Viewport Specimen */}
      <div className="relative p-5 sm:p-6 specimen-grid-dark flex-1 flex flex-col justify-between gap-5 overflow-hidden">
        {/* Scanning beam animation during Stage 0 & 1 */}
        <AnimatePresence>
          {stage === 0 && !paused && (
            <motion.div
              aria-hidden="true"
              initial={{ y: -24, opacity: 0 }}
              animate={{ y: 260, opacity: [0, 0.9, 0.9, 0] }}
              exit={{ opacity: 0 }}
              transition={{ duration: 2.1, ease: 'linear', repeat: Infinity }}
              className="pointer-events-none absolute inset-x-0 top-0 h-[2px] z-20"
              style={{
                background:
                  'linear-gradient(90deg, transparent 0%, rgba(167,139,250,0.9) 50%, transparent 100%)',
              }}
            />
          )}
        </AnimatePresence>

        {/* Mock Target Storefront Specimen */}
        <div className="relative bg-[#16171C] border border-white/[0.08] rounded-[10px] p-4 space-y-4">
          <div className="flex items-center justify-between border-b border-white/[0.06] pb-3">
            <span className="font-mono text-[11px] text-[#A1A6B2]">
              checkout.atelier-fixture.local
            </span>
            <span className="font-mono text-[11px] text-[#A78BFA]">
              {showLabels ? 'ARIA Active' : 'Unlabeled DOM'}
            </span>
          </div>

          {/* 3 Icon-Only Controls with Animated Set-of-Marks Reticles */}
          <div className="grid grid-cols-3 gap-3">
            {[
              {
                num: '1',
                icon: Search,
                before: '"button"',
                after: 'Search catalog',
                highRisk: false,
              },
              {
                num: '2',
                icon: Heart,
                before: '"button"',
                after: 'Save to wishlist',
                highRisk: false,
              },
              {
                num: '3',
                icon: CreditCard,
                before: '"button"',
                after: 'Caution, Place order',
                highRisk: true,
              },
            ].map((ctrl, idx) => {
              const Icon = ctrl.icon;
              return (
                <div
                  key={ctrl.num}
                  className="relative bg-[#1E1F25] border border-white/[0.08] rounded-[8px] p-3 flex flex-col items-start gap-2.5"
                >
                  {/* Animated Set-of-Marks Reticle */}
                  <motion.div
                    aria-hidden="true"
                    initial={false}
                    animate={{
                      opacity: showReticles ? 1 : 0,
                      scale: showReticles ? 1 : 0.94,
                    }}
                    transition={{
                      duration: 0.35,
                      delay: idx * 0.08,
                      ease: EASE_LINEAR,
                    }}
                    className={`pointer-events-none absolute -inset-[1px] rounded-[8px] border-[1.5px] ${
                      ctrl.highRisk && showLabels
                        ? 'border-[#EF4444]'
                        : 'border-[#A78BFA]'
                    }`}
                  >
                    <span
                      className={`absolute -top-2.5 left-2 px-1.5 py-0.5 rounded-[4px] font-mono text-[10px] font-medium leading-none text-white ${
                        ctrl.highRisk && showLabels ? 'bg-[#B91C1C]' : 'bg-[#6D28D9]'
                      }`}
                    >
                      {ctrl.num}
                    </span>
                  </motion.div>

                  <div className="w-8 h-8 rounded-[6px] bg-[#111216] border border-white/[0.08] flex items-center justify-center">
                    <Icon
                      className={`w-4 h-4 ${
                        ctrl.highRisk ? 'text-[#FCA5A5]' : 'text-[#F7F8F8]'
                      }`}
                      aria-hidden="true"
                    />
                  </div>

                  <div className="w-full min-h-[34px]">
                    <AnimatePresence mode="wait">
                      {showLabels ? (
                        <motion.div
                          key="after"
                          initial={{ opacity: 0, y: 4 }}
                          animate={{ opacity: 1, y: 0 }}
                          exit={{ opacity: 0, y: -4 }}
                          transition={{ duration: 0.28, delay: idx * 0.06, ease: EASE_LINEAR }}
                          className="space-y-0.5"
                        >
                          <div
                            className={`text-[11px] font-medium leading-tight flex items-center gap-1 ${
                              ctrl.highRisk ? 'text-[#FCA5A5]' : 'text-[#6EE7B7]'
                            }`}
                          >
                            {ctrl.highRisk && (
                              <ShieldAlert className="w-3 h-3 shrink-0" aria-hidden="true" />
                            )}
                            <span className="truncate">{ctrl.after}</span>
                          </div>
                          <div className="font-mono text-[10px] text-[#A1A6B2]">aria-label</div>
                        </motion.div>
                      ) : (
                        <motion.div
                          key="before"
                          initial={{ opacity: 0, y: 4 }}
                          animate={{ opacity: 1, y: 0 }}
                          exit={{ opacity: 0, y: -4 }}
                          transition={{ duration: 0.22, ease: EASE_LINEAR }}
                          className="space-y-0.5"
                        >
                          <div className="font-mono text-[11px] text-[#A1A6B2]">{ctrl.before}</div>
                          <div className="font-mono text-[10px] text-[#A1A6B2]/75">
                            no accessible name
                          </div>
                        </motion.div>
                      )}
                    </AnimatePresence>
                  </div>
                </div>
              );
            })}
          </div>

          {/* Sensitive Card Input with Animated Pixel Blackout Redaction */}
          <div className="relative bg-[#111216] border border-white/[0.08] rounded-[8px] px-3.5 py-2.5 flex items-center justify-between gap-3 overflow-hidden">
            <div className="flex items-center gap-2 min-w-0">
              <ShoppingBag className="w-3.5 h-3.5 text-[#A1A6B2] shrink-0" aria-hidden="true" />
              <span className="font-mono text-xs text-[#A1A6B2] truncate">
                Card: 4242 •••• •••• 4242
              </span>
            </div>
            <motion.div
              initial={false}
              animate={{
                opacity: showRedaction ? 1 : 0,
                x: showRedaction ? 0 : 12,
              }}
              transition={{ duration: 0.3, ease: EASE_LINEAR }}
              className="px-2 py-0.5 bg-[#08090A] border border-white/[0.16] rounded-[4px] font-mono text-[10px] text-[#F7F8F8] whitespace-nowrap shrink-0"
            >
              PIXELS REDACTED
            </motion.div>
          </div>
        </div>

        {/* Animated Data-Bus SVG Connector + Gemini JSON Telemetry */}
        <div className="space-y-3">
          <div className="relative h-8 flex items-center justify-center" aria-hidden="true">
            <svg viewBox="0 0 460 32" className="w-full h-8 overflow-visible">
              <line
                x1="20"
                y1="16"
                x2="440"
                y2="16"
                stroke="rgba(255,255,255,0.12)"
                strokeWidth="1"
              />
              <motion.line
                x1="20"
                y1="16"
                x2="440"
                y2="16"
                stroke="#A78BFA"
                strokeWidth="2"
                initial={{ pathLength: 0 }}
                animate={{ pathLength: showVisionBus ? 1 : stage === 1 ? 0.45 : 0.15 }}
                transition={{ duration: 0.55, ease: EASE_LINEAR }}
              />
              {[20, 160, 300, 440].map((cx, i) => (
                <motion.circle
                  key={cx}
                  cx={cx}
                  cy="16"
                  r={stage === i ? 4.5 : 3}
                  fill={stage >= i ? '#A78BFA' : '#26272E'}
                  stroke="#08090A"
                  strokeWidth="1.5"
                  animate={{ scale: stage === i ? 1.2 : 1 }}
                  transition={{ duration: 0.25 }}
                />
              ))}
            </svg>
          </div>

          {/* Live Announcement Output Bar */}
          <div className="bg-[#16171C] border border-white/[0.08] rounded-[8px] px-4 py-3 flex flex-col sm:flex-row sm:items-center justify-between gap-2">
            <div className="min-w-0">
              <p className="text-xs text-[#A1A6B2] truncate">{current.status}</p>
              <AnimatePresence mode="wait">
                <motion.p
                  key={current.readerLine}
                  initial={{ opacity: 0, y: 4 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -4 }}
                  transition={{ duration: 0.25, ease: EASE_LINEAR }}
                  className={`font-mono text-xs mt-1 truncate ${
                    current.isAfter ? 'text-[#6EE7B7]' : 'text-[#F7F8F8]'
                  }`}
                >
                  {current.readerLine}
                </motion.p>
              </AnimatePresence>
            </div>

            {/* Subtle animated acoustic waveform when ARIA is live */}
            <div className="flex items-end gap-1 h-5 shrink-0" aria-hidden="true">
              {[0.4, 0.9, 0.6, 1, 0.5].map((h, i) => (
                <motion.span
                  key={i}
                  className={`w-[3px] rounded-[2px] ${
                    current.isAfter ? 'bg-[#A78BFA]' : 'bg-white/20'
                  }`}
                  animate={
                    current.isAfter && !paused
                      ? { height: [6, Math.round(h * 18), 5] }
                      : { height: 5 }
                  }
                  transition={{
                    duration: 0.75,
                    delay: i * 0.1,
                    repeat: current.isAfter && !paused ? Infinity : 0,
                    ease: 'easeInOut',
                  }}
                />
              ))}
            </div>
          </div>
        </div>
      </div>

      {/* Footer Strip */}
      <div className="px-5 py-2.5 border-t border-white/[0.08] bg-[#16171C] flex items-center justify-between text-[11px] font-mono text-[#A1A6B2]">
        <span>Shortcut: Alt+Shift+L · WeakMap Undo</span>
        <span className="tabular-nums">Budget &lt;= 4.0 s</span>
      </div>
    </div>
  );
}
