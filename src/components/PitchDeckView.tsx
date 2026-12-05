import { useEffect, useRef, useState } from 'react';
import {
  ChevronLeft,
  ChevronRight,
  Download,
  FileText,
  Grid2x2,
  Maximize2,
  Printer,
} from 'lucide-react';
import { PITCH_DECK_SLIDES, type DeckSlide } from '../data/pitchDeckData';
import { downloadRelabelPptx } from '../lib/exportPptx';

function SlideCanvas({ slide, compact = false }: { slide: DeckSlide; compact?: boolean }) {
  return (
    <div
      className={`w-full aspect-[16/9] bg-[#F5F4F0] border border-[#D4D1CA] flex flex-col justify-between overflow-hidden ${
        compact ? 'p-4' : 'p-7 sm:p-10 lg:p-12'
      }`}
    >
      {/* Top Drafting Strip */}
      <div className="flex items-center justify-between gap-4 border-b border-[#D4D1CA] pb-2.5 shrink-0">
        <span
          className={`font-mono text-[#52524E] truncate ${
            compact ? 'text-[9px]' : 'text-[11px] sm:text-xs'
          }`}
        >
          {slide.kicker}
        </span>
        <span
          className={`font-mono font-medium text-[#C2410C] tabular-nums shrink-0 ${
            compact ? 'text-[9px]' : 'text-[11px] sm:text-xs'
          }`}
        >
          Relabel · {slide.number} / 12
        </span>
      </div>

      {/* Slide Main Content */}
      <div className="flex-1 flex flex-col justify-center py-4 min-h-0">
        {slide.layout === 'title' ? (
          <div className="space-y-5">
            <div className="w-12 h-1 bg-[#C2410C]" aria-hidden="true" />
            <h2
              className={`font-medium tracking-[-0.03em] text-[#191919] leading-[1.05] ${
                compact ? 'text-xl' : 'text-4xl sm:text-5xl lg:text-6xl'
              }`}
            >
              {slide.title}
            </h2>
            {slide.subtitle && (
              <p
                className={`text-[#52524E] max-w-[68ch] leading-relaxed ${
                  compact ? 'text-[10px] line-clamp-3' : 'text-sm sm:text-base lg:text-lg'
                }`}
              >
                {slide.subtitle}
              </p>
            )}
            {!compact && (
              <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 pt-4">
                {[
                  ['01. Gap-Filler', 'Acts only on unlabeled controls'],
                  ['02. Set-of-Marks', 'Numbered boxes + Gemini Vision'],
                  ['03. Safety First', 'Caution prefix + zero retention'],
                  ['04. Reversible', 'Standard ARIA + WeakMap Undo'],
                ].map(([head, desc]) => (
                  <div
                    key={head}
                    className="bg-[#FFFFFF] border border-[#D4D1CA] p-3.5 rounded-[2px]"
                  >
                    <div className="font-mono text-xs font-medium text-[#C2410C] mb-1">
                      {head}
                    </div>
                    <div className="text-xs text-[#191919] leading-snug">{desc}</div>
                  </div>
                ))}
              </div>
            )}
          </div>
        ) : (
          <div className="space-y-4">
            <div>
              <h2
                className={`font-medium tracking-[-0.02em] text-[#191919] leading-[1.12] text-balance ${
                  compact ? 'text-sm' : 'text-2xl sm:text-3xl lg:text-[2.1rem]'
                }`}
              >
                {slide.title}
              </h2>
              {slide.subtitle && !compact && (
                <p className="text-xs sm:text-sm text-[#52524E] mt-2 max-w-[78ch]">
                  {slide.subtitle}
                </p>
              )}
            </div>

            {/* STATS LAYOUT */}
            {slide.layout === 'stats' && slide.stats && (
              <div
                className={`grid grid-cols-2 sm:grid-cols-5 ${compact ? 'gap-1.5' : 'gap-3 pt-2'}`}
              >
                {slide.stats.map((st, idx) => (
                  <div
                    key={st.label}
                    className={`border rounded-[2px] flex flex-col justify-between ${
                      compact ? 'p-1.5' : 'p-4 min-h-[175px]'
                    } ${
                      idx === 0
                        ? 'bg-[#191919] border-[#191919] text-white'
                        : 'bg-[#FFFFFF] border-[#D4D1CA] text-[#191919]'
                    }`}
                  >
                    <p
                      className={`font-mono font-medium tabular-nums ${
                        compact ? 'text-xs' : 'text-2xl sm:text-3xl'
                      } ${idx === 0 ? 'text-[#E96A26]' : 'text-[#C2410C]'}`}
                    >
                      {st.value}
                    </p>
                    <div>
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
                            idx === 0 ? 'text-[#D4D1CA]' : 'text-[#52524E]'
                          }`}
                        >
                          {st.detail}
                        </p>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            )}

            {/* TWO COLUMN LAYOUT */}
            {slide.layout === 'two_column' && slide.columns && (
              <div className={`grid grid-cols-1 sm:grid-cols-2 ${compact ? 'gap-2' : 'gap-4 pt-1'}`}>
                {slide.columns.map((col) => (
                  <div
                    key={col.heading}
                    className={`bg-[#FFFFFF] border rounded-[2px] overflow-hidden ${
                      col.accent ? 'border-[#191919]' : 'border-[#D4D1CA]'
                    }`}
                  >
                    <div
                      className={`px-3.5 py-2 font-medium ${
                        compact ? 'text-[9px] py-1 px-2' : 'text-xs sm:text-sm'
                      } ${
                        col.accent
                          ? 'bg-[#191919] text-white'
                          : 'bg-[#ECEAE4] text-[#191919] border-b border-[#D4D1CA]'
                      }`}
                    >
                      {col.heading}
                    </div>
                    {!compact && (
                      <ul className="p-4 space-y-2.5 text-xs sm:text-[13px] text-[#191919] leading-relaxed">
                        {col.bullets.map((b) => (
                          <li key={b} className="flex items-start gap-2">
                            <span className="font-mono text-[#C2410C] shrink-0" aria-hidden="true">
                              –
                            </span>
                            <span>{b}</span>
                          </li>
                        ))}
                      </ul>
                    )}
                  </div>
                ))}
              </div>
            )}

            {/* PIPELINE LAYOUT */}
            {slide.layout === 'pipeline' && slide.steps && (
              <div
                className={`grid grid-cols-2 lg:grid-cols-4 ${compact ? 'gap-1.5' : 'gap-3 pt-2'}`}
              >
                {slide.steps.map((step) => (
                  <div
                    key={step.num}
                    className={`bg-[#FFFFFF] border border-[#D4D1CA] rounded-[2px] flex flex-col justify-between ${
                      compact ? 'p-1.5' : 'p-4 min-h-[195px]'
                    }`}
                  >
                    <div>
                      <span
                        className={`font-mono font-medium text-[#C2410C] block ${
                          compact ? 'text-[10px]' : 'text-lg mb-1.5'
                        }`}
                      >
                        {step.num}
                      </span>
                      <h3
                        className={`font-medium text-[#191919] leading-snug ${
                          compact ? 'text-[9px]' : 'text-sm mb-2'
                        }`}
                      >
                        {step.title}
                      </h3>
                      {!compact && (
                        <p className="text-xs text-[#52524E] leading-relaxed">{step.detail}</p>
                      )}
                    </div>
                    {!compact && (
                      <div className="pt-2.5 mt-3 border-t border-[#ECEAE4] font-mono text-xs font-medium text-[#191919] tabular-nums">
                        {step.metric}
                      </div>
                    )}
                  </div>
                ))}
              </div>
            )}

            {/* TABLE LAYOUT */}
            {slide.layout === 'table' && slide.tableHeaders && slide.tableRows && !compact && (
              <div className="bg-[#FFFFFF] border border-[#D4D1CA] rounded-[2px] overflow-x-auto">
                <table className="w-full text-left border-collapse text-xs sm:text-[13px]">
                  <thead>
                    <tr className="bg-[#191919] text-white">
                      {slide.tableHeaders.map((h) => (
                        <th key={h} className="py-2.5 px-3.5 font-medium">
                          {h}
                        </th>
                      ))}
                    </tr>
                  </thead>
                  <tbody>
                    {slide.tableRows.map((row, rIdx) => (
                      <tr
                        key={row.col1}
                        className={`border-b last:border-b-0 border-[#D4D1CA] align-top ${
                          rIdx % 2 === 1 ? 'bg-[#F5F4F0]' : 'bg-[#FFFFFF]'
                        }`}
                      >
                        <td className="py-2.5 px-3.5 font-mono text-xs font-medium text-[#C2410C] whitespace-nowrap">
                          {row.col1}
                        </td>
                        <td className="py-2.5 px-3.5 text-[#191919]">{row.col2}</td>
                        <td className="py-2.5 px-3.5 text-[#52524E]">{row.col3}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}

            {/* TIMELINE LAYOUT */}
            {slide.layout === 'timeline' && slide.steps && (
              <div
                className={`grid grid-cols-1 sm:grid-cols-5 ${compact ? 'gap-1' : 'gap-2.5 pt-2'}`}
              >
                {slide.steps.map((step, idx) => (
                  <div
                    key={step.num}
                    className="bg-[#FFFFFF] border border-[#D4D1CA] rounded-[2px] overflow-hidden flex flex-col justify-between"
                  >
                    <div>
                      <div
                        className={`px-2.5 py-1.5 font-mono text-white font-medium tabular-nums ${
                          compact ? 'text-[8px]' : 'text-[11px]'
                        } ${idx === 2 ? 'bg-[#C2410C]' : 'bg-[#191919]'}`}
                      >
                        {step.num}
                      </div>
                      <div className={compact ? 'p-1.5' : 'p-3'}>
                        <p
                          className={`font-medium text-[#191919] leading-snug ${
                            compact ? 'text-[8px]' : 'text-xs sm:text-sm mb-1.5'
                          }`}
                        >
                          {step.title}
                        </p>
                        {!compact && (
                          <p className="text-[11px] sm:text-xs text-[#52524E] leading-relaxed">
                            {step.detail}
                          </p>
                        )}
                      </div>
                    </div>
                    {!compact && (
                      <div className="px-3 pb-2.5 font-mono text-[10px] font-medium text-[#C2410C]">
                        {step.metric}
                      </div>
                    )}
                  </div>
                ))}
              </div>
            )}
          </div>
        )}
      </div>

      {/* Bottom Footer Rule */}
      <div className="border-t border-[#D4D1CA] pt-2 shrink-0 flex items-center justify-between gap-4">
        <span
          className={`font-mono text-[#52524E] truncate ${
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
  const [showNotes, setShowNotes] = useState(true);
  const [gridView, setGridView] = useState(false);
  const [exporting, setExporting] = useState(false);
  const [exportStatus, setExportStatus] = useState<string | null>(null);
  const stageRef = useRef<HTMLDivElement | null>(null);

  const currentSlide = PITCH_DECK_SLIDES[currentIndex];
  const total = PITCH_DECK_SLIDES.length;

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
        setCurrentIndex((i) => Math.min(total - 1, i + 1));
      } else if (e.key === 'ArrowLeft' || e.key === 'PageUp') {
        e.preventDefault();
        setCurrentIndex((i) => Math.max(0, i - 1));
      } else if (e.key === 'Home') {
        setCurrentIndex(0);
      } else if (e.key === 'End') {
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
    setExportStatus('Generating 12-slide widescreen PowerPoint (.pptx)…');
    try {
      await downloadRelabelPptx();
      setExportStatus('Downloaded Relabel_Hackathon_Deck.pptx with embedded speaker notes.');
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
      <div className="no-print flex flex-wrap items-center justify-between gap-4 border-b border-[#D4D1CA] pb-5 mb-6">
        <div>
          <p className="font-mono text-xs text-[#52524E] mb-1">
            16:9 Widescreen Presentation · Arrow keys to navigate · Press N for notes, G for grid
          </p>
          <h1 className="text-2xl font-medium tracking-[-0.02em] text-[#191919]">
            Relabel Hackathon Pitch Deck (12 Slides)
          </h1>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => setGridView((v) => !v)}
            aria-pressed={gridView}
            className={`inline-flex items-center gap-1.5 min-h-[40px] px-3.5 border text-xs font-medium rounded-[2px] whitespace-nowrap cursor-pointer ${
              gridView
                ? 'bg-[#191919] border-[#191919] text-white'
                : 'bg-[#FFFFFF] border-[#D4D1CA] text-[#191919] hover:bg-[#ECEAE4]'
            }`}
          >
            <Grid2x2 className="w-3.5 h-3.5" aria-hidden="true" />
            {gridView ? 'Single Slide' : 'All 12 Slides'}
          </button>

          <button
            type="button"
            onClick={() => setShowNotes((v) => !v)}
            aria-pressed={showNotes}
            className={`inline-flex items-center gap-1.5 min-h-[40px] px-3.5 border text-xs font-medium rounded-[2px] whitespace-nowrap cursor-pointer ${
              showNotes
                ? 'bg-[#ECEAE4] border-[#191919] text-[#191919]'
                : 'bg-[#FFFFFF] border-[#D4D1CA] text-[#52524E] hover:text-[#191919]'
            }`}
          >
            <FileText className="w-3.5 h-3.5" aria-hidden="true" />
            Speaker Notes
          </button>

          <button
            type="button"
            onClick={() => window.print()}
            className="inline-flex items-center gap-1.5 min-h-[40px] px-3.5 border border-[#D4D1CA] bg-[#FFFFFF] hover:bg-[#ECEAE4] text-xs font-medium text-[#191919] rounded-[2px] whitespace-nowrap cursor-pointer"
          >
            <Printer className="w-3.5 h-3.5" aria-hidden="true" />
            Print / PDF
          </button>

          <button
            type="button"
            onClick={handleFullscreen}
            className="inline-flex items-center gap-1.5 min-h-[40px] px-3.5 border border-[#D4D1CA] bg-[#FFFFFF] hover:bg-[#ECEAE4] text-xs font-medium text-[#191919] rounded-[2px] whitespace-nowrap cursor-pointer"
          >
            <Maximize2 className="w-3.5 h-3.5" aria-hidden="true" />
            Present
          </button>

          <button
            type="button"
            disabled={exporting}
            onClick={() => void handleExportPptx()}
            className="inline-flex items-center gap-2 min-h-[40px] px-4 bg-[#C2410C] hover:bg-[#9A3412] disabled:opacity-50 text-white text-xs font-medium rounded-[2px] whitespace-nowrap cursor-pointer"
          >
            <Download className="w-3.5 h-3.5" aria-hidden="true" />
            {exporting ? 'Exporting .pptx…' : 'Download .pptx'}
          </button>
        </div>
      </div>

      {exportStatus && (
        <div
          role="status"
          aria-live="polite"
          className="no-print mb-5 px-4 py-2.5 bg-[#ECEAE4] border border-[#D4D1CA] text-xs font-mono text-[#191919] rounded-[2px]"
        >
          {exportStatus}
        </div>
      )}

      {/* Interactive View: Grid Overview vs Single Slide Stage */}
      <div className="no-print">
        {gridView ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
            {PITCH_DECK_SLIDES.map((slide, idx) => (
              <button
                key={slide.number}
                type="button"
                onClick={() => {
                  setCurrentIndex(idx);
                  setGridView(false);
                }}
                className={`text-left group cursor-pointer rounded-[2px] transition-colors ${
                  idx === currentIndex ? 'ring-2 ring-[#C2410C]' : 'hover:ring-1 hover:ring-[#191919]'
                }`}
              >
                <SlideCanvas slide={slide} compact />
                <div className="mt-1.5 flex items-center justify-between text-xs text-[#52524E]">
                  <span className="font-medium text-[#191919] truncate">
                    {slide.number}. {slide.title}
                  </span>
                </div>
              </button>
            ))}
          </div>
        ) : (
          <div className="space-y-5">
            {/* Active 16:9 Slide Stage */}
            <div ref={stageRef} className="bg-[#191919] p-1 sm:p-2 rounded-[2px]">
              <SlideCanvas slide={currentSlide} />
            </div>

            {/* Slide Navigation Strip */}
            <div className="flex flex-wrap items-center justify-between gap-4 bg-[#FFFFFF] border border-[#D4D1CA] rounded-[2px] px-4 py-3">
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  disabled={currentIndex === 0}
                  onClick={() => setCurrentIndex((i) => Math.max(0, i - 1))}
                  className="inline-flex items-center gap-1 min-h-[38px] px-3 border border-[#D4D1CA] bg-[#F5F4F0] hover:bg-[#ECEAE4] disabled:opacity-40 text-xs font-medium text-[#191919] rounded-[2px] cursor-pointer"
                >
                  <ChevronLeft className="w-4 h-4" aria-hidden="true" />
                  Previous
                </button>
                <button
                  type="button"
                  disabled={currentIndex === total - 1}
                  onClick={() => setCurrentIndex((i) => Math.min(total - 1, i + 1))}
                  className="inline-flex items-center gap-1 min-h-[38px] px-3 border border-[#D4D1CA] bg-[#F5F4F0] hover:bg-[#ECEAE4] disabled:opacity-40 text-xs font-medium text-[#191919] rounded-[2px] cursor-pointer"
                >
                  Next
                  <ChevronRight className="w-4 h-4" aria-hidden="true" />
                </button>
              </div>

              {/* Compact slide index selector */}
              <nav aria-label="Slide index" className="flex flex-wrap items-center gap-1">
                {PITCH_DECK_SLIDES.map((s, idx) => (
                  <button
                    key={s.number}
                    type="button"
                    aria-label={`Go to slide ${s.number}: ${s.title}`}
                    aria-current={idx === currentIndex ? 'step' : undefined}
                    onClick={() => setCurrentIndex(idx)}
                    className={`w-8 h-8 font-mono text-xs tabular-nums rounded-[2px] transition-colors cursor-pointer ${
                      idx === currentIndex
                        ? 'bg-[#C2410C] text-white font-medium'
                        : 'bg-[#F5F4F0] text-[#52524E] hover:bg-[#ECEAE4] hover:text-[#191919]'
                    }`}
                  >
                    {s.number}
                  </button>
                ))}
              </nav>

              <span className="font-mono text-xs text-[#52524E] tabular-nums">
                Slide {currentSlide.number} of {total}
              </span>
            </div>

            {/* Speaker Notes Drawer */}
            {showNotes && (
              <section
                aria-labelledby="speaker-notes-heading"
                className="bg-[#FFFFFF] border border-[#D4D1CA] rounded-[2px] p-5"
              >
                <div className="flex items-center justify-between gap-2 border-b border-[#ECEAE4] pb-2 mb-2.5">
                  <h2
                    id="speaker-notes-heading"
                    className="font-mono text-xs font-medium text-[#191919]"
                  >
                    Speaker Notes — Slide {currentSlide.number}
                  </h2>
                  <span className="font-mono text-[11px] text-[#52524E]">
                    Embedded automatically in exported .pptx
                  </span>
                </div>
                <p className="text-sm text-[#52524E] leading-relaxed">
                  {currentSlide.speakerNotes}
                </p>
              </section>
            )}
          </div>
        )}
      </div>

      {/* Print-only Full 12-Slide Layout for Crisp PDF Export */}
      <div className="hidden print:block space-y-6">
        {PITCH_DECK_SLIDES.map((slide) => (
          <div key={slide.number} className="print-slide">
            <SlideCanvas slide={slide} />
          </div>
        ))}
      </div>
    </div>
  );
}
