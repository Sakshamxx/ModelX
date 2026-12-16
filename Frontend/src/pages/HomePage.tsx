import { useState } from 'react';
import { motion } from 'motion/react';
import { ArrowRight, ChevronDown, Sparkles } from 'lucide-react';
import { Link } from 'react-router-dom';
import { BlackHoleHero } from '../components/black-hole/BlackHoleHero';
import { BudgetBoard } from '../components/landing/BudgetBoard';
import { DeveloperRadar } from '../components/landing/DeveloperRadar';
import { Footer } from '../components/landing/Footer';
import { KpiRow } from '../components/landing/KpiRow';
import Particles from '../components/landing/Particles';
import { PriceTrendChart } from '../components/landing/PriceTrendChart';
import { Section } from '../components/landing/Section';
import { LiquidStage } from '../components/liquid/LiquidStage';

export default function HomePage() {
  const [webgpuFailed, setWebgpuFailed] = useState(false);

  return (
    <main id="main-content" className="relative min-h-screen w-full bg-void">
      <div className="relative min-h-[640px] h-screen w-full overflow-hidden">
        <div className="absolute inset-0">
          {!webgpuFailed ? (
            <BlackHoleHero onError={() => setWebgpuFailed(true)} />
          ) : (
            <div className="auth-fallback" aria-hidden />
          )}
          <div className="pointer-events-none absolute inset-x-0 bottom-0 h-[46vh] bg-gradient-to-t from-void via-void/80 to-transparent" />
          <div className="pointer-events-none absolute inset-x-0 top-0 h-28 bg-gradient-to-b from-void/80 to-transparent" />
        </div>

        <div className="relative z-10 mx-auto flex h-full w-full max-w-6xl flex-col items-start justify-center px-4 pt-16 text-left sm:px-6">
          <motion.div
            initial={{ opacity: 0, x: -20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.65, ease: [0.22, 1, 0.36, 1] }}
            className="inline-flex items-center gap-2 rounded-full border border-white/15 bg-white/[0.06] px-3.5 py-1.5 text-[11px] font-medium uppercase tracking-[0.22em] text-white/75 backdrop-blur-xl"
          >
            <span className="h-1.5 w-1.5 rounded-full bg-accent shadow-[0_0_8px_#a855f7]" />
            ModelX · 2023–2026 Pricing Dataset
          </motion.div>

          <motion.h1
            initial={{ opacity: 0, x: -28 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.75, delay: 0.08, ease: [0.22, 1, 0.36, 1] }}
            className="mt-5 max-w-2xl text-4xl font-semibold tracking-tight text-white drop-shadow-[0_4px_24px_rgba(0,0,0,0.8)] sm:text-6xl md:text-7xl"
          >
            Price of{' '}
            <span className="bg-gradient-to-r from-[#c4b5fd] via-[#a855f7] to-[#e9d5ff] bg-clip-text text-transparent">
              Intelligence
            </span>
          </motion.h1>

          <motion.p
            initial={{ opacity: 0, x: -28 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.75, delay: 0.16, ease: [0.22, 1, 0.36, 1] }}
            className="mt-5 max-w-lg text-[15px] leading-relaxed text-white/70 sm:text-base"
          >
            Live pricing intelligence across 4,400+ AI model listings. Predict token costs, compare
            providers, and choose the best model for your budget.
          </motion.p>

          <motion.div
            initial={{ opacity: 0, x: -28 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.75, delay: 0.24, ease: [0.22, 1, 0.36, 1] }}
            className="mt-8 flex w-full flex-col items-stretch gap-3 sm:w-auto sm:flex-row sm:items-center"
          >
            <Link
              to="/predict"
              className="mx-focus group flex items-center justify-center gap-2 rounded-2xl border border-white/25 bg-black/75 px-7 py-3.5 text-sm font-semibold text-white shadow-[inset_0_1px_0_rgba(255,255,255,0.2),0_12px_32px_-10px_rgba(0,0,0,0.9)] backdrop-blur-xl transition-all duration-200 hover:border-white/45 hover:bg-black/90"
            >
              Predict and Analyze
              <ArrowRight size={16} className="transition-transform duration-200 group-hover:translate-x-0.5" />
            </Link>
            <Link
              to="/assistant"
              className="mx-focus flex items-center justify-center gap-2 rounded-2xl border border-white/15 bg-white/[0.08] px-7 py-3.5 text-sm font-medium text-white/90 shadow-[inset_0_1px_0_rgba(255,255,255,0.2)] backdrop-blur-2xl transition-all duration-200 hover:border-white/30 hover:bg-white/[0.14]"
            >
              <Sparkles size={16} className="text-accent" />
              AI Assistant
            </Link>
          </motion.div>
        </div>

        <a
          href="#snapshot"
          aria-label="Scroll to market snapshot"
          className="mx-focus absolute bottom-6 left-1/2 z-10 flex -translate-x-1/2 items-center gap-1.5 rounded-full border border-white/12 bg-black/45 px-3.5 py-1.5 text-[11px] font-medium text-white/60 backdrop-blur-xl transition-colors hover:border-white/25 hover:text-white"
        >
          Explore market data
          <ChevronDown size={13} />
        </a>
      </div>

      <div className="relative bg-void">
        <Particles
          particleCount={220}
          particleSpread={11}
          speed={0.08}
          particleColors={['#896ABD', '#A855F7', '#c4b5fd']}
          particleBaseSize={60}
          glow={0.5}
          twinkle={0.4}
          drift="up"
          driftSpeed={0.5}
          opacity={0.85}
          className="pointer-events-none absolute inset-0"
        />
        <div className="relative">
          <LiquidStage>
            <Section
              id="snapshot"
              eyebrow="Snapshot"
              title="Market at a glance"
              description="Aggregated pricing and coverage across tracked models, developers, and inference providers."
            >
              <KpiRow />
            </Section>

            <Section
              eyebrow="Trend"
              title="Models are getting cheaper"
              description="Weekly median and minimum input token prices from 2023 to 2026 across chat and responses endpoints."
            >
              <PriceTrendChart />
            </Section>

            <Section
              eyebrow="Developers"
              title="Who ships the most"
              description="Comparing the top five labs by catalog size, output price competitiveness, and average model capabilities."
            >
              <DeveloperRadar />
            </Section>

            <Section
              eyebrow="Value"
              title="Most budget-friendly right now"
              description="Lowest-cost production listings ranked by output price per million tokens."
            >
              <BudgetBoard />
            </Section>
          </LiquidStage>
        </div>
      </div>

      <Footer />
    </main>
  );
}
