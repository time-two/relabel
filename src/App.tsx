import { useState } from 'react';
import { AnimatePresence, MotionConfig, motion } from 'motion/react';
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

const EASE_LINEAR = [0.22, 1, 0.36, 1] as const;

export default function App() {
  const [route, setRoute] = useState<AppRoute>('overview');

  function navigate(next: AppRoute) {
    setRoute(next);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }

  return (
    <MotionConfig reducedMotion="user">
      <div className="min-h-screen flex flex-col bg-[#08090A] text-[#F7F8F8]">
        {/* WCAG 2.2 AA Skip Navigation Link */}
        <a
          href="#main-content"
          className="sr-only focus:not-sr-only focus:fixed focus:top-3 focus:left-3 focus:z-50 focus:px-4 focus:py-2 focus:bg-[#6D28D9] focus:text-white focus:text-xs focus:font-medium focus:rounded-[6px]"
        >
          Skip to main content
        </a>

        {/* Strict 3-Zone Top Bar Contract (gap-8, single-line controls, zero pills/subtitles) */}
        <header className="no-print sticky top-0 z-30 bg-[#08090A]/90 backdrop-blur-md border-b border-white/[0.08]">
          <div className="max-w-[1320px] mx-auto px-6 h-16 flex items-center justify-between gap-8">
            {/* Zone 1: Single clean wordmark */}
            <button
              type="button"
              onClick={() => navigate('overview')}
              className="text-lg font-semibold tracking-[-0.025em] text-[#F7F8F8] whitespace-nowrap shrink-0 cursor-pointer"
            >
              Relabel
            </button>

            {/* Zone 2: 4 concise single-line nav links with smooth violet active indicator */}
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
                    className={`relative py-2 text-sm font-medium transition-colors duration-150 whitespace-nowrap shrink-0 cursor-pointer ${
                      active ? 'text-[#F7F8F8]' : 'text-[#A1A6B2] hover:text-[#F7F8F8]'
                    }`}
                  >
                    {item.label}
                    {active && (
                      <motion.span
                        layoutId="nav-active-underline"
                        transition={{ duration: 0.28, ease: EASE_LINEAR }}
                        className="absolute inset-x-0 -bottom-[1px] h-[2px] bg-[#A78BFA]"
                      />
                    )}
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
                  className="min-h-[40px] px-4 py-2 bg-[#6D28D9] hover:bg-[#5B21B6] text-white text-xs font-medium rounded-[6px] transition-colors duration-150 whitespace-nowrap shrink-0 cursor-pointer"
                >
                  Download PPTX
                </button>
              ) : (
                <button
                  type="button"
                  onClick={() => navigate('demo')}
                  className="min-h-[40px] px-4 py-2 bg-[#6D28D9] hover:bg-[#5B21B6] text-white text-xs font-medium rounded-[6px] transition-colors duration-150 whitespace-nowrap shrink-0 cursor-pointer"
                >
                  Launch Demo
                </button>
              )}
            </div>
          </div>
        </header>

        {/* Main Content with Crisp Compositor Route Transitions */}
        <main id="main-content" className="flex-1">
          <AnimatePresence mode="wait">
            <motion.div
              key={route}
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -6 }}
              transition={{ duration: 0.22, ease: EASE_LINEAR }}
            >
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
            </motion.div>
          </AnimatePresence>
        </main>

        {/* Quiet Dark Footer */}
        <footer className="no-print border-t border-white/[0.08] bg-[#111216] mt-12">
          <div className="max-w-[1200px] mx-auto px-6 py-8 flex flex-col sm:flex-row sm:items-center justify-between gap-4 text-xs text-[#A1A6B2]">
            <div>
              <span className="font-medium text-[#F7F8F8]">Relabel</span>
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
                className="hover:text-[#F7F8F8] underline-offset-2 hover:underline whitespace-nowrap cursor-pointer"
              >
                Interactive Demo
              </button>
              <button
                type="button"
                onClick={() => navigate('safety')}
                className="hover:text-[#F7F8F8] underline-offset-2 hover:underline whitespace-nowrap cursor-pointer"
              >
                Privacy &amp; Architecture
              </button>
              <button
                type="button"
                onClick={() => navigate('deck')}
                className="hover:text-[#F7F8F8] underline-offset-2 hover:underline whitespace-nowrap cursor-pointer"
              >
                Pitch Deck (.pptx)
              </button>
              <a
                href="https://github.com/time-two/relabel"
                target="_blank"
                rel="noopener noreferrer"
                className="hover:text-[#F7F8F8] underline-offset-2 hover:underline whitespace-nowrap"
              >
                GitHub
              </a>
            </div>
          </div>
        </footer>
      </div>
    </MotionConfig>
  );
}
