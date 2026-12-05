import { useEffect, useRef, useState } from 'react';
import { AnimatePresence, motion, useReducedMotion } from 'motion/react';
import {
  ChevronLeft,
  ChevronRight,
  Download,
  FileText,
  Grid2x2,
  Maximize2,
  Pause,
  Play,
  Printer,
} from 'lucide-react';
import { PITCH_DECK_SLIDES, type DeckSlide } from '../data/pitchDeckData';
import { downloadRelabelPptx } from '../lib/exportPptx';

const EASE = [0.22, 1, 0.36, 1] as const;

const ROUND1_SECTIONS: Array<{ label: string; slideIndex: number }> = [
  { label: '01 Problem Statement', slideIndex: 1 },
  { label: '02 Proposed Idea', slideIndex: 2 },
  { label: '03 Approach', slideIndex: 3 },
  { label: '04 Key Features', slideIndex: 6 },
  { label: '05 Expected Impact', slideIndex: 11 },
];

function parsePercent(raw: string): number {
  const match = raw.match(/(\d+(?:\.\d+)?)%/);
  return match ? Math.max(0, Math.min(100, Number(match[1]))) : 0;
}

function SlideCanvas({
  slide,
  compact = false,
  motionEnabled = true,
}: {
  slide: DeckSlide;
  compact?: boolean;
  motionEnabled?: boolean;
}) {
  const prefersReduced = useReducedMotion();
  const animateLive = !compact && motionEnabled && !prefersReduced;

  return (
    <div
      className={`relative w-full aspect-[16/9] bg-[#0B0C10] border border-white/[0.1] flex flex-col justify-between overflow-hidden ${
        compact ? 'p-4 rounded-[8px]' : 'p-7 sm:p-10 lg:p-12 rounded-[10px]'
      }`}
    >
      {/* Subtle Architectural Motion Backdrop (single-slide mode only) */}
      {!compact && (
        <div
          className="pointer-events-none absolute inset-0 overflow-hidden"
          aria-hidden="true"
        >
          <div
            className="absolute inset-0 opacity-[0.22]"
            style={{
              backgroundImage:
                'radial-gradient(ellipse 60% 45% at 85% 0%, rgba(124, 58, 237, 0.24), transparent 70%)',
            }}
          />
          {slide.layout === 'title' && (
            <>
              {/* Precision coordinate grid */}
              <div
                className="absolute inset-0 opacity-[0.14]"
                style={{
                  backgroundImage:
                    'linear-gradient(to right, rgba(255,255,255,0.06) 1px, transparent 1px), linear-gradient(to bottom, rgba(255,255,255,0.06) 1px, transparent 1px)',
                  backgroundSize: '44px 44px',
                }}
              />
              {/* Animated vertical scanline sweep */}
              {animateLive && (
                <motion.div
                  initial={{ x: '-15%', opacity: 0 }}
                  animate={{ x: '115%', opacity: [0, 0.55, 0] }}
                  transition={{ duration: 4.8, repeat: Infinity, ease: 'linear', repeatDelay: 1.4 }}
                  className="absolute inset-y-0 w-32 bg-gradient-to-r from-transparent via-[#A78BFA]/20 to-transparent"
                />
              )}
              {/* Animated SVG Set-of-Marks geometric accent on right side of title slide */}
              <svg
                viewBox="0 0 260 180"
                className="hidden md:block absolute right-10 top-16 w-[230px] lg:w-[270px] h-auto opacity-80"
                fill="none"
              >
                <rect
                  x="12"
                  y="14"
                  width="236"
                  height="152"
                  rx="8"
                  stroke="rgba(255,255,255,0.12)"
                  strokeWidth="1"
                  fill="rgba(22,23,28,0.65)"
                />
                <rect x="24" y="28" width="90" height="10" rx="2" fill="rgba(161,166,178,0.22)" />
                {/* Reticle box 1 */}
                <motion.rect
                  x="24"
                  y="54"
                  width="94"
                  height="42"
                  rx="4"
                  stroke="#A78BFA"
                  strokeWidth="1.5"
                  fill="rgba(109,40,217,0.14)"
                  animate={animateLive ? { opacity: [0.55, 1, 0.55] } : undefined}
                  transition={{ duration: 2.8, repeat: Infinity, ease: 'easeInOut' }}
                />
                <rect x="24" y="42" width="20" height="13" rx="2" fill="#6D28D9" />
                <text x="31" y="51" fill="#FFFFFF" fontSize="8" fontFamily="monospace">
                  1
                </text>
                <text x="34" y="79" fill="#F7F8F8" fontSize="9" fontFamily="monospace">
                  aria-label
                </text>

                {/* Reticle box 2 */}
                <motion.rect
                  x="134"
                  y="54"
                  width="100"
                  height="42"
                  rx="4"
                  stroke="#A78BFA"
                  strokeWidth="1.5"
                  fill="rgba(109,40,217,0.1)"
                  animate={animateLive ? { opacity: [0.55, 1, 0.55] } : undefined}
                  transition={{ duration: 2.8, delay: 0.9, repeat: Infinity, ease: 'easeInOut' }}
                />
                <rect x="134" y="42" width="20" height="13" rx="2" fill="#6D28D9" />
                <text x="141" y="51" fill="#FFFFFF" fontSize="8" fontFamily="monospace">
                  2
                </text>
                <text x="144" y="79" fill="#A78BFA" fontSize="9" fontFamily="monospace">
                  Caution, Pay
                </text>

                {/* Signal bus line */}
                <path
                  d="M 24 128 L 234 128"
                  stroke="rgba(255,255,255,0.14)"
                  strokeWidth="1.5"
                />
                {animateLive && (
                  <motion.circle
                    r="3.5"
                    cy="128"
                    fill="#A78BFA"
                    animate={{ cx: [28, 230] }}
                    transition={{ duration: 2.4, repeat: Infinity, ease: 'easeInOut' }}
                  />
                )}
                <text x="24" y="148" fill="#A1A6B2" fontSize="8.5" fontFamily="monospace">
                  GEMINI VISION · SET-OF-MARKS · ARIA
                </text>
              </svg>
            </>
          )}
        </div>
      )}

      {/* Top Drafting Strip */}
      <div className="relative z-10 flex items-center justify-between gap-4 border-b border-white/[0.08] pb-2.5 shrink-0">
        <span
          className={`font-mono text-[#A1A6B2] truncate ${
            compact ? 'text-[9px]' : 'text-[11px] sm:text-xs'
          }`}
        >
          {slide.kicker}
        </span>
        <span
          className={`font-mono font-medium text-[#A78BFA] tabular-nums shrink-0 ${
            compact ? 'text-[9px]' : 'text-[11px] sm:text-xs'
          }`}
        >
          Relabel · {slide.number} / {PITCH_DECK_SLIDES.length}
        </span>
      </div>

      {/* Slide Main Content */}
      <div className="relative z-10 flex-1 flex flex-col justify-center py-4 min-h-0">
        {slide.layout === 'title' ? (
          <div className="space-y-5">
            <motion.div
              initial={animateLive ? { scaleX: 0 } : false}
              animate={{ scaleX: 1 }}
              transition={{ duration: 0.45, ease: EASE }}
              style={{ transformOrigin: 'left center' }}
              className="w-12 h-1 bg-[#7C3AED] rounded-[2px]"
              aria-hidden="true"
            />
            <motion.h2
              initial={animateLive ? { opacity: 0, y: 12 } : false}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.4, ease: EASE }}
              className={`font-semibold tracking-[-0.03em] text-[#F7F8F8] leading-[1.05] ${
                compact ? 'text-xl' : 'text-4xl sm:text-5xl lg:text-6xl'
              }`}
            >
              {slide.title}
            </motion.h2>
            {slide.subtitle && (
              <motion.p
                initial={animateLive ? { opacity: 0, y: 10 } : false}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.4, delay: 0.08, ease: EASE }}
                className={`text-[#A1A6B2] max-w-[58ch] leading-relaxed ${
                  compact ? 'text-[10px] line-clamp-3' : 'text-sm sm:text-base lg:text-lg'
                }`}
              >
                {slide.subtitle}
              </motion.p>
            )}
            {!compact && (
              <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 pt-4">
                {[
                  ['01. Gap-Filler', 'Acts only on unlabeled controls'],
                  ['02. Set-of-Marks', 'Numbered boxes + Gemini Vision'],
                  ['03. Safety First', 'Caution prefix + zero retention'],
                  ['04. Reversible', 'Standard ARIA + WeakMap Undo'],
                ].map(([head, desc], idx) => (
                  <motion.div
                    key={head}
                    initial={animateLive ? { opacity: 0, y: 12 } : false}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.35, delay: 0.14 + idx * 0.06, ease: EASE }}
                    className="bg-[#16171C]/95 border border-white/[0.08] p-3.5 rounded-[8px]"
                  >
                    <div className="font-mono text-xs font-medium text-[#A78BFA] mb-1">
                      {head}
                    </div>
                    <div className="text-xs text-[#F7F8F8] leading-snug">{desc}</div>
                  </motion.div>
                ))}
              </div>
            )}
          </div>
        ) : (
          <div className="space-y-4">
            <motion.div
              initial={animateLive ? { opacity: 0, y: 8 } : false}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.32, ease: EASE }}
            >
              <h2
                className={`font-semibold tracking-[-0.02em] text-[#F7F8F8] leading-[1.12] text-balance ${
                  compact ? 'text-sm' : 'text-2xl sm:text-3xl lg:text-[2.1rem]'
                }`}
              >
                {slide.title}
              </h2>
              {slide.subtitle && !compact && (
                <p className="text-xs sm:text-sm text-[#A1A6B2] mt-2 max-w-[78ch]">
                  {slide.subtitle}
                </p>
              )}
            </motion.div>

            {slide.layout === 'stats' && slide.stats && (
              <div
                className={`grid grid-cols-2 sm:grid-cols-5 ${compact ? 'gap-1.5' : 'gap-3 pt-2'}`}
              >
                {slide.stats.map((st, idx) => {
                  const pct = parsePercent(st.value);
                  return (
                    <motion.div
                      key={st.label}
                      initial={animateLive ? { opacity: 0, y: 14 } : false}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ duration: 0.36, delay: 0.08 + idx * 0.06, ease: EASE }}
                      className={`border rounded-[8px] flex flex-col justify-between ${
                        compact ? 'p-1.5' : 'p-4 min-h-[180px]'
                      } ${
                        idx === 0
                          ? 'bg-[#6D28D9] border-[#7C3AED] text-white'
                          : 'bg-[#16171C] border-white/[0.08] text-[#F7F8F8]'
                      }`}
                    >
                      <div>
                        <p
                          className={`font-mono font-medium tabular-nums ${
                            compact ? 'text-xs' : 'text-2xl sm:text-3xl'
                          } ${idx === 0 ? 'text-white' : 'text-[#A78BFA]'}`}
                        >
                          {st.value}
                        </p>
                        {!compact && pct > 0 && (
                          <div
                            className={`mt-2.5 h-1.5 w-full rounded-[2px] overflow-hidden ${
                              idx === 0 ? 'bg-white/25' : 'bg-white/[0.08]'
                            }`}
                            aria-hidden="true"
                          >
                            <motion.div
                              initial={animateLive ? { scaleX: 0 } : false}
                              animate={{ scaleX: pct / 100 }}
                              transition={{
                                duration: 0.65,
                                delay: 0.2 + idx * 0.07,
                                ease: EASE,
                              }}
                              style={{ transformOrigin: 'left center' }}
                              className={`h-full w-full ${
                                idx === 0 ? 'bg-white' : 'bg-[#A78BFA]'
                              }`}
                            />
                          </div>
                        )}
                      </div>
                      <div className="pt-2">
                        <p
                          className={`font-medium leading-snug ${
                            compact ? 'text-[8px]' : 'text-xs sm:text-sm'
                          }`}
                        >
                          {st.label}
                        </p>
                        {!compact && (
                          <p
                            className={`text-[11px] mt-1 leading-snug ${
                              idx === 0 ? 'text-white/90' : 'text-[#A1A6B2]'
                            }`}
                          >
                            {st.detail}
                          </p>
                        )}
                      </div>
                    </motion.div>
                  );
                })}
              </div>
            )}

            {slide.layout === 'two_column' && slide.columns && (
              <div className={`grid grid-cols-1 sm:grid-cols-2 ${compact ? 'gap-2' : 'gap-4 pt-1'}`}>
                {slide.columns.map((col, cIdx) => (
                  <motion.div
                    key={col.heading}
                    initial={animateLive ? { opacity: 0, y: 12 } : false}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.36, delay: 0.08 + cIdx * 0.08, ease: EASE }}
                    className={`bg-[#16171C] border rounded-[8px] overflow-hidden ${
                      col.accent ? 'border-[#A78BFA]/45' : 'border-white/[0.08]'
                    }`}
                  >
                    <div
                      className={`px-3.5 py-2 font-medium ${
                        compact ? 'text-[9px] py-1 px-2' : 'text-xs sm:text-sm'
                      } ${
                        col.accent
                          ? 'bg-[#6D28D9] text-white'
                          : 'bg-[#1E1F25] text-[#F7F8F8] border-b border-white/[0.08]'
                      }`}
                    >
                      {col.heading}
                    </div>
                    {!compact && (
                      <ul className="p-4 space-y-2.5 text-xs sm:text-[13px] text-[#F7F8F8] leading-relaxed">
                        {col.bullets.map((b, bIdx) => (
                          <motion.li
                            key={b}
                            initial={animateLive ? { opacity: 0, x: -6 } : false}
                            animate={{ opacity: 1, x: 0 }}
                            transition={{
                              duration: 0.28,
                              delay: 0.16 + cIdx * 0.08 + bIdx * 0.05,
                              ease: EASE,
                            }}
                            className="flex items-start gap-2"
                          >
                            <span className="font-mono text-[#A78BFA] shrink-0" aria-hidden="true">
                              –
                            </span>
                            <span>{b}</span>
                          </motion.li>
                        ))}
                      </ul>
                    )}
                  </motion.div>
                ))}
              </div>
            )}

            {slide.layout === 'pipeline' && slide.steps && (
              <div className="space-y-3 pt-1">
                {/* Animated SVG Signal Rail connecting Stage 01 → 04 */}
                {!compact && (
                  <div className="hidden lg:block px-8" aria-hidden="true">
                    <svg viewBox="0 0 900 18" className="w-full h-4" fill="none">
                      <line
                        x1="20"
                        y1="9"
                        x2="880"
                        y2="9"
                        stroke="rgba(255,255,255,0.14)"
                        strokeWidth="1.5"
                      />
                      {[20, 306, 593, 880].map((cx) => (
                        <circle
                          key={cx}
                          cx={cx}
                          cy="9"
                          r="4"
                          fill="#16171C"
                          stroke="#A78BFA"
                          strokeWidth="1.5"
                        />
                      ))}
                      {animateLive && (
                        <motion.circle
                          r="4.5"
                          cy="9"
                          fill="#A78BFA"
                          animate={{ cx: [20, 306, 593, 880] }}
                          transition={{
                            duration: 3.4,
                            repeat: Infinity,
                            ease: 'easeInOut',
                            repeatDelay: 0.5,
                          }}
                        />
                      )}
                    </svg>
                  </div>
                )}
                <div
                  className={`grid grid-cols-2 lg:grid-cols-4 ${compact ? 'gap-1.5' : 'gap-3'}`}
                >
                  {slide.steps.map((step, idx) => (
                    <motion.div
                      key={step.num}
                      initial={animateLive ? { opacity: 0, y: 14 } : false}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ duration: 0.36, delay: 0.08 + idx * 0.07, ease: EASE }}
                      className={`bg-[#16171C] border border-white/[0.08] rounded-[8px] flex flex-col justify-between ${
                        compact ? 'p-1.5' : 'p-4 min-h-[185px]'
                      }`}
                    >
                      <div>
                        <span
                          className={`font-mono font-medium text-[#A78BFA] block ${
                            compact ? 'text-[10px]' : 'text-lg mb-1.5'
                          }`}
                        >
                          {step.num}
                        </span>
                        <h3
                          className={`font-medium text-[#F7F8F8] leading-snug ${
                            compact ? 'text-[9px]' : 'text-sm mb-2'
                          }`}
                        >
                          {step.title}
                        </h3>
                        {!compact && (
                          <p className="text-xs text-[#A1A6B2] leading-relaxed">{step.detail}</p>
                        )}
                      </div>
                      {!compact && (
                        <div className="pt-2.5 mt-3 border-t border-white/[0.06] font-mono text-xs font-medium text-[#F7F8F8] tabular-nums">
                          {step.metric}
                        </div>
                      )}
                    </motion.div>
                  ))}
                </div>
              </div>
            )}

            {slide.layout === 'table' && slide.tableHeaders && slide.tableRows && !compact && (
              <div className="bg-[#16171C] border border-white/[0.08] rounded-[8px] overflow-x-auto">
                <table className="w-full text-left border-collapse text-xs sm:text-[13px]">
                  <thead>
                    <tr className="bg-[#1E1F25] text-[#F7F8F8] border-b border-white/[0.08]">
                      {slide.tableHeaders.map((h) => (
                        <th key={h} className="py-2.5 px-3.5 font-medium">
                          {h}
                        </th>
                      ))}
                    </tr>
                  </thead>
                  <tbody>
                    {slide.tableRows.map((row, rIdx) => (
                      <motion.tr
                        key={row.col1}
                        initial={animateLive ? { opacity: 0, y: 6 } : false}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ duration: 0.28, delay: 0.1 + rIdx * 0.05, ease: EASE }}
                        className={`border-b last:border-b-0 border-white/[0.06] align-top ${
                          rIdx % 2 === 1 ? 'bg-[#111216]' : 'bg-[#16171C]'
                        }`}
                      >
                        <td className="py-2.5 px-3.5 font-mono text-xs font-medium text-[#A78BFA] whitespace-nowrap">
                          {row.col1}
                        </td>
                        <td className="py-2.5 px-3.5 text-[#F7F8F8]">{row.col2}</td>
                        <td className="py-2.5 px-3.5 text-[#A1A6B2]">{row.col3}</td>
                      </motion.tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}

            {slide.layout === 'timeline' && slide.steps && (
              <div className="space-y-3 pt-1">
                {!compact && (
                  <div className="h-1 w-full bg-white/[0.08] rounded-[2px] overflow-hidden" aria-hidden="true">
                    <motion.div
                      initial={animateLive ? { scaleX: 0 } : false}
                      animate={{ scaleX: 1 }}
                      transition={{ duration: 1.0, delay: 0.12, ease: EASE }}
                      style={{ transformOrigin: 'left center' }}
                      className="h-full w-full bg-gradient-to-r from-[#6D28D9] via-[#A78BFA] to-[#6D28D9]"
                    />
                  </div>
                )}
                <div
                  className={`grid grid-cols-1 sm:grid-cols-5 ${compact ? 'gap-1' : 'gap-2.5'}`}
                >
                  {slide.steps.map((step, idx) => (
                    <motion.div
                      key={step.num}
                      initial={animateLive ? { opacity: 0, y: 12 } : false}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ duration: 0.34, delay: 0.08 + idx * 0.06, ease: EASE }}
                      className="bg-[#16171C] border border-white/[0.08] rounded-[8px] overflow-hidden flex flex-col justify-between"
                    >
                      <div>
                        <div
                          className={`px-2.5 py-1.5 font-mono text-white font-medium tabular-nums ${
                            compact ? 'text-[8px]' : 'text-[11px]'
                          } ${idx === 2 ? 'bg-[#6D28D9]' : 'bg-[#1E1F25]'}`}
                        >
                          {step.num}
                        </div>
                        <div className={compact ? 'p-1.5' : 'p-3'}>
                          <p
                            className={`font-medium text-[#F7F8F8] leading-snug ${
                              compact ? 'text-[8px]' : 'text-xs sm:text-sm mb-1.5'
                            }`}
                          >
                            {step.title}
                          </p>
                          {!compact && (
                            <p className="text-[11px] sm:text-xs text-[#A1A6B2] leading-relaxed">
                              {step.detail}
                            </p>
                          )}
                        </div>
                      </div>
                      {!compact && (
                        <div className="px-3 pb-2.5 font-mono text-[10px] font-medium text-[#A78BFA]">
                          {step.metric}
                        </div>
                      )}
                    </motion.div>
                  ))}
                </div>
              </div>
            )}
          </div>
        )}
      </div>

      {/* Bottom Footer Rule */}
      <div className="relative z-10 border-t border-white/[0.08] pt-2 shrink-0 flex items-center justify-between gap-4">
        <span
          className={`font-mono text-[#A1A6B2] truncate ${
            compact ? 'text-[8px]' : 'text-[11px]'
          }`}
        >
          {slide.footerNote}
        </span>
      </div>
    </div>
  );
}

export default function PitchDeckView() {
  const [currentIndex, setCurrentIndex] = useState(0);
  const [direction, setDirection] = useState(1);
  const [showNotes, setShowNotes] = useState(true);
  const [gridView, setGridView] = useState(false);
  const [motionEnabled, setMotionEnabled] = useState(true);
  const [exporting, setExporting] = useState(false);
  const [exportStatus, setExportStatus] = useState<string | null>(null);
  const stageRef = useRef<HTMLDivElement | null>(null);

  const currentSlide = PITCH_DECK_SLIDES[currentIndex];
  const total = PITCH_DECK_SLIDES.length;

  function goToSlide(nextIdx: number) {
    const clamped = Math.max(0, Math.min(total - 1, nextIdx));
    setDirection(clamped >= currentIndex ? 1 : -1);
    setCurrentIndex(clamped);
  }

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (
        document.activeElement instanceof HTMLInputElement ||
        document.activeElement instanceof HTMLTextAreaElement
      ) {
        return;
      }
      if (e.key === 'ArrowRight' || e.key === 'PageDown') {
        e.preventDefault();
        setDirection(1);
        setCurrentIndex((i) => Math.min(total - 1, i + 1));
      } else if (e.key === 'ArrowLeft' || e.key === 'PageUp') {
        e.preventDefault();
        setDirection(-1);
        setCurrentIndex((i) => Math.max(0, i - 1));
      } else if (e.key === 'Home') {
        setDirection(-1);
        setCurrentIndex(0);
      } else if (e.key === 'End') {
        setDirection(1);
        setCurrentIndex(total - 1);
      } else if (e.key.toLowerCase() === 'n') {
        setShowNotes((v) => !v);
      } else if (e.key.toLowerCase() === 'g') {
        setGridView((v) => !v);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [total]);

  async function handleExportPptx() {
    setExporting(true);
    setExportStatus('Generating 12-slide Round 1 widescreen PowerPoint (.pptx)…');
    try {
      await downloadRelabelPptx();
      setExportStatus(
        'Downloaded Relabel_Round1_Pitch_Deck.pptx (Dark Violet Edition) with speaker notes.'
      );
    } catch (err) {
      setExportStatus(
        err instanceof Error
          ? `Could not export PPTX: ${err.message}`
          : 'Could not export PowerPoint file.'
      );
    } finally {
      setExporting(false);
    }
  }

  function handleFullscreen() {
    if (!stageRef.current) return;
    if (document.fullscreenElement) {
      void document.exitFullscreen();
    } else if (stageRef.current.requestFullscreen) {
      void stageRef.current.requestFullscreen();
    }
  }

  return (
    <div className="max-w-[1260px] mx-auto px-6 py-8">
      {/* Deck Controls Toolbar */}
      <div className="no-print flex flex-wrap items-center justify-between gap-4 border-b border-white/[0.08] pb-5 mb-5">
        <div>
          <p className="font-mono text-xs text-[#A78BFA] mb-1">
            Round 1 Solution Deck · 16:9 Widescreen · Arrow keys to navigate
          </p>
          <h1 className="text-2xl font-semibold tracking-[-0.02em] text-[#F7F8F8]">
            Relabel Round 1 Pitch Deck ({total} Slides)
          </h1>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => setMotionEnabled((v) => !v)}
            aria-pressed={!motionEnabled}
            className={`inline-flex items-center gap-1.5 min-h-[40px] px-3.5 border text-xs font-medium rounded-[6px] whitespace-nowrap cursor-pointer ${
              motionEnabled
                ? 'bg-[#16171C] border-white/[0.1] text-[#F7F8F8] hover:bg-[#1E1F25]'
                : 'bg-[#1E1F25] border-[#A78BFA]/50 text-[#A78BFA]'
            }`}
          >
            {motionEnabled ? (
              <Pause className="w-3.5 h-3.5" aria-hidden="true" />
            ) : (
              <Play className="w-3.5 h-3.5" aria-hidden="true" />
            )}
            {motionEnabled ? 'Pause Motion' : 'Play Motion'}
          </button>

          <button
            type="button"
            onClick={() => setGridView((v) => !v)}
            aria-pressed={gridView}
            className={`inline-flex items-center gap-1.5 min-h-[40px] px-3.5 border text-xs font-medium rounded-[6px] whitespace-nowrap cursor-pointer ${
              gridView
                ? 'bg-[#6D28D9] border-[#6D28D9] text-white'
                : 'bg-[#16171C] border-white/[0.1] text-[#F7F8F8] hover:bg-[#1E1F25]'
            }`}
          >
            <Grid2x2 className="w-3.5 h-3.5" aria-hidden="true" />
            {gridView ? 'Single Slide' : 'All 12 Slides'}
          </button>

          <button
            type="button"
            onClick={() => setShowNotes((v) => !v)}
            aria-pressed={showNotes}
            className={`inline-flex items-center gap-1.5 min-h-[40px] px-3.5 border text-xs font-medium rounded-[6px] whitespace-nowrap cursor-pointer ${
              showNotes
                ? 'bg-[#1E1F25] border-[#A78BFA]/50 text-[#F7F8F8]'
                : 'bg-[#16171C] border-white/[0.1] text-[#A1A6B2] hover:text-[#F7F8F8]'
            }`}
          >
            <FileText className="w-3.5 h-3.5" aria-hidden="true" />
            Speaker Notes
          </button>

          <button
            type="button"
            onClick={() => window.print()}
            className="inline-flex items-center gap-1.5 min-h-[40px] px-3.5 border border-white/[0.1] bg-[#16171C] hover:bg-[#1E1F25] text-xs font-medium text-[#F7F8F8] rounded-[6px] whitespace-nowrap cursor-pointer"
          >
            <Printer className="w-3.5 h-3.5" aria-hidden="true" />
            Print / PDF
          </button>

          <button
            type="button"
            onClick={handleFullscreen}
            className="inline-flex items-center gap-1.5 min-h-[40px] px-3.5 border border-white/[0.1] bg-[#16171C] hover:bg-[#1E1F25] text-xs font-medium text-[#F7F8F8] rounded-[6px] whitespace-nowrap cursor-pointer"
          >
            <Maximize2 className="w-3.5 h-3.5" aria-hidden="true" />
            Present
          </button>

          <button
            type="button"
            disabled={exporting}
            onClick={() => void handleExportPptx()}
            className="inline-flex items-center gap-2 min-h-[40px] px-4 bg-[#6D28D9] hover:bg-[#5B21B6] disabled:opacity-50 text-white text-xs font-medium rounded-[6px] whitespace-nowrap cursor-pointer"
          >
            <Download className="w-3.5 h-3.5" aria-hidden="true" />
            {exporting ? 'Exporting .pptx…' : 'Download .pptx'}
          </button>
        </div>
      </div>

      {/* Round 1 Rubric Quick-Jump Strip */}
      <nav
        aria-label="Round 1 rubric sections"
        className="no-print flex flex-wrap items-center gap-2 mb-5"
      >
        <span className="font-mono text-[11px] text-[#A1A6B2] mr-1">Round 1 Rubric:</span>
        {ROUND1_SECTIONS.map((sec) => {
          const active = currentIndex === sec.slideIndex;
          return (
            <button
              key={sec.label}
              type="button"
              onClick={() => {
                setGridView(false);
                goToSlide(sec.slideIndex);
              }}
              className={`min-h-[34px] px-3 font-mono text-xs rounded-[6px] border transition-colors cursor-pointer ${
                active
                  ? 'bg-[#6D28D9] border-[#6D28D9] text-white'
                  : 'bg-[#16171C] border-white/[0.08] text-[#A1A6B2] hover:text-[#F7F8F8] hover:border-white/20'
              }`}
            >
              {sec.label}
            </button>
          );
        })}
      </nav>

      {exportStatus && (
        <div
          role="status"
          aria-live="polite"
          className="no-print mb-5 px-4 py-2.5 bg-[#16171C] border border-[#A78BFA]/35 text-xs font-mono text-[#F7F8F8] rounded-[8px]"
        >
          {exportStatus}
        </div>
      )}

      {/* Interactive View */}
      <div className="no-print">
        {gridView ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
            {PITCH_DECK_SLIDES.map((slide, idx) => (
              <button
                key={slide.number}
                type="button"
                onClick={() => {
                  goToSlide(idx);
                  setGridView(false);
                }}
                className={`text-left group cursor-pointer rounded-[8px] transition-colors ${
                  idx === currentIndex
                    ? 'ring-2 ring-[#A78BFA]'
                    : 'hover:ring-1 hover:ring-white/30'
                }`}
              >
                <SlideCanvas slide={slide} compact motionEnabled={false} />
                <div className="mt-2 flex items-center justify-between text-xs text-[#A1A6B2]">
                  <span className="font-medium text-[#F7F8F8] truncate">
                    {slide.number}. {slide.title}
                  </span>
                </div>
              </button>
            ))}
          </div>
        ) : (
          <div className="space-y-5">
            {/* Active 16:9 Slide Stage with Crisp Motion Transitions */}
            <div
              ref={stageRef}
              className="bg-[#111216] border border-white/[0.08] p-1.5 sm:p-2 rounded-[12px] overflow-hidden"
            >
              <AnimatePresence mode="wait">
                <motion.div
                  key={currentSlide.number}
                  initial={motionEnabled ? { opacity: 0, x: direction * 20 } : false}
                  animate={{ opacity: 1, x: 0 }}
                  exit={motionEnabled ? { opacity: 0, x: direction * -20 } : undefined}
                  transition={{ duration: 0.24, ease: EASE }}
                >
                  <SlideCanvas slide={currentSlide} motionEnabled={motionEnabled} />
                </motion.div>
              </AnimatePresence>
            </div>

            {/* Slide Navigation Strip */}
            <div className="flex flex-wrap items-center justify-between gap-4 bg-[#16171C] border border-white/[0.08] rounded-[10px] px-4 py-3">
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  disabled={currentIndex === 0}
                  onClick={() => goToSlide(currentIndex - 1)}
                  className="inline-flex items-center gap-1 min-h-[38px] px-3 border border-white/[0.1] bg-[#1E1F25] hover:bg-[#26272E] disabled:opacity-40 text-xs font-medium text-[#F7F8F8] rounded-[6px] cursor-pointer"
                >
                  <ChevronLeft className="w-4 h-4" aria-hidden="true" />
                  Previous
                </button>
                <button
                  type="button"
                  disabled={currentIndex === total - 1}
                  onClick={() => goToSlide(currentIndex + 1)}
                  className="inline-flex items-center gap-1 min-h-[38px] px-3 border border-white/[0.1] bg-[#1E1F25] hover:bg-[#26272E] disabled:opacity-40 text-xs font-medium text-[#F7F8F8] rounded-[6px] cursor-pointer"
                >
                  Next
                  <ChevronRight className="w-4 h-4" aria-hidden="true" />
                </button>
              </div>

              <nav aria-label="Slide index" className="flex flex-wrap items-center gap-1">
                {PITCH_DECK_SLIDES.map((s, idx) => (
                  <button
                    key={s.number}
                    type="button"
                    aria-label={`Go to slide ${s.number}: ${s.title}`}
                    aria-current={idx === currentIndex ? 'step' : undefined}
                    onClick={() => goToSlide(idx)}
                    className={`w-8 h-8 font-mono text-xs tabular-nums rounded-[6px] transition-colors cursor-pointer ${
                      idx === currentIndex
                        ? 'bg-[#6D28D9] text-white font-medium'
                        : 'bg-[#111216] text-[#A1A6B2] hover:bg-[#1E1F25] hover:text-[#F7F8F8]'
                    }`}
                  >
                    {s.number}
                  </button>
                ))}
              </nav>

              <span className="font-mono text-xs text-[#A1A6B2] tabular-nums">
                Slide {currentSlide.number} of {total}
              </span>
            </div>

            {showNotes && (
              <section
                aria-labelledby="speaker-notes-heading"
                className="bg-[#16171C] border border-white/[0.08] rounded-[10px] p-5"
              >
                <div className="flex items-center justify-between gap-2 border-b border-white/[0.08] pb-2 mb-2.5">
                  <h2
                    id="speaker-notes-heading"
                    className="font-mono text-xs font-medium text-[#A78BFA]"
                  >
                    Speaker Notes — Slide {currentSlide.number}
                  </h2>
                  <span className="font-mono text-[11px] text-[#A1A6B2]">
                    Embedded automatically in exported .pptx
                  </span>
                </div>
                <p className="text-sm text-[#A1A6B2] leading-relaxed">
                  {currentSlide.speakerNotes}
                </p>
              </section>
            )}
          </div>
        )}
      </div>

      {/* Print-only Full 12-Slide Layout */}
      <div className="hidden print:block space-y-6">
        {PITCH_DECK_SLIDES.map((slide) => (
          <div key={slide.number} className="print-slide">
            <SlideCanvas slide={slide} motionEnabled={false} />
          </div>
        ))}
      </div>
    </div>
  );
}
