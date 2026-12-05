import { useState } from 'react';
import DemoHarnessView from './components/DemoHarnessView';
import LandingView from './components/LandingView';
import PitchDeckView from './components/PitchDeckView';
import SafetySpecView from './components/SafetySpecView';
import { downloadRelabelPptx } from './lib/exportPptx';

type AppRoute = 'overview' | 'demo' | 'safety' | 'deck';

const NAV_ITEMS: Array<{ id: AppRoute; label: string }> = [
  { id: 'overview', label: 'Overview' },
  { id: 'demo', label: 'Live Demo' },
  { id: 'safety', label: 'Safety & Spec' },
  { id: 'deck', label: 'Pitch Deck' },
];

export default function App() {
  const [route, setRoute] = useState<AppRoute>('overview');

  function navigate(next: AppRoute) {
    setRoute(next);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }

  return (
    <div className="min-h-screen flex flex-col bg-[#F5F4F0] text-[#191919]">
      {/* WCAG 2.2 AA Skip Navigation Link */}
      <a
        href="#main-content"
        className="sr-only focus:not-sr-only focus:fixed focus:top-3 focus:left-3 focus:z-50 focus:px-4 focus:py-2 focus:bg-[#191919] focus:text-white focus:text-xs focus:font-medium"
      >
        Skip to main content
      </a>

      {/* Strict 3-Zone Top Bar Contract (gap-8, single-line controls, zero pills/subtitles) */}
      <header className="no-print sticky top-0 z-30 bg-[#F5F4F0] border-b border-[#D4D1CA]">
        <div className="max-w-[1320px] mx-auto px-6 h-16 flex items-center justify-between gap-8">
          {/* Zone 1: Single clean wordmark */}
          <button
            type="button"
            onClick={() => navigate('overview')}
            className="text-lg font-semibold tracking-[-0.02em] text-[#191919] whitespace-nowrap shrink-0 cursor-pointer"
          >
            Relabel
          </button>

          {/* Zone 2: 4 concise single-line nav links */}
          <nav
            aria-label="Primary navigation"
            className="flex items-center gap-5 sm:gap-7 overflow-x-auto"
          >
            {NAV_ITEMS.map((item) => {
              const active = route === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => navigate(item.id)}
                  aria-current={active ? 'page' : undefined}
                  className={`py-1 text-sm font-medium transition-colors duration-150 whitespace-nowrap shrink-0 border-b-2 cursor-pointer ${
                    active
                      ? 'text-[#191919] border-[#C2410C]'
                      : 'text-[#52524E] border-transparent hover:text-[#191919] hover:border-[#B8B4AA]'
                  }`}
                >
                  {item.label}
                </button>
              );
            })}
          </nav>

          {/* Zone 3: Single Primary Action */}
          <div className="hidden sm:flex items-center shrink-0">
            {route === 'deck' ? (
              <button
                type="button"
                onClick={() => void downloadRelabelPptx()}
                className="min-h-[40px] px-4 py-2 bg-[#C2410C] hover:bg-[#9A3412] text-white text-xs font-medium rounded-[2px] transition-colors duration-150 whitespace-nowrap shrink-0 cursor-pointer"
              >
                Download PPTX
              </button>
            ) : (
              <button
                type="button"
                onClick={() => navigate('demo')}
                className="min-h-[40px] px-4 py-2 bg-[#191919] hover:bg-[#333330] text-white text-xs font-medium rounded-[2px] transition-colors duration-150 whitespace-nowrap shrink-0 cursor-pointer"
              >
                Launch Demo
              </button>
            )}
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main id="main-content" className="flex-1">
        {route === 'overview' && (
          <LandingView
            onOpenDemo={() => navigate('demo')}
            onOpenDeck={() => navigate('deck')}
            onOpenSafety={() => navigate('safety')}
          />
        )}
        {route === 'demo' && <DemoHarnessView />}
        {route === 'safety' && <SafetySpecView />}
        {route === 'deck' && <PitchDeckView />}
      </main>

      {/* Quiet Footer */}
      <footer className="no-print border-t border-[#D4D1CA] bg-[#ECEAE4] mt-12">
        <div className="max-w-[1200px] mx-auto px-6 py-8 flex flex-col sm:flex-row sm:items-center justify-between gap-4 text-xs text-[#52524E]">
          <div>
            <span className="font-medium text-[#191919]">Relabel</span>
            <span aria-hidden="true" className="mx-2">
              ·
            </span>
            <span>
              Gap-filler providing suggested ARIA labels. Supplements NVDA, JAWS, VoiceOver, and
              TalkBack.
            </span>
          </div>
          <div className="flex items-center gap-5 shrink-0">
            <button
              type="button"
              onClick={() => navigate('demo')}
              className="hover:text-[#191919] underline-offset-2 hover:underline whitespace-nowrap cursor-pointer"
            >
              Interactive Demo
            </button>
            <button
              type="button"
              onClick={() => navigate('safety')}
              className="hover:text-[#191919] underline-offset-2 hover:underline whitespace-nowrap cursor-pointer"
            >
              Privacy &amp; Architecture
            </button>
            <button
              type="button"
              onClick={() => navigate('deck')}
              className="hover:text-[#191919] underline-offset-2 hover:underline whitespace-nowrap cursor-pointer"
            >
              Pitch Deck (.pptx)
            </button>
          </div>
        </div>
      </footer>
    </div>
  );
}
