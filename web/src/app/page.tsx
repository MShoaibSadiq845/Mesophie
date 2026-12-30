'use client';

import React, { useState } from 'react';
import { MotionConfig } from 'framer-motion';
import { LandingNavbar } from '@/components/landing/navbar';
import { HeroShowcase } from '@/components/landing/hero-showcase';
import { TopHighlightsGrid } from '@/components/landing/top-highlights-grid';
import { VisualShowcase } from '@/components/landing/visual-showcase';
import { AboutGrid } from '@/components/landing/about-grid';
import { FeatureSections } from '@/components/landing/feature-sections';
import { HowItWorksSection } from '@/components/landing/how-it-works';
import { CtaAndFooter } from '@/components/landing/cta-footer';

export default function HomePage() {
  const [lang, setLang] = useState<'en' | 'de'>('en');

  return (
    <MotionConfig reducedMotion="user">
      <div className="min-h-screen overflow-x-hidden bg-[#F5F1E8] text-[#1C2420]">
        <LandingNavbar
          lang={lang}
          onToggleLang={() => setLang((prev) => (prev === 'en' ? 'de' : 'en'))}
        />
        <main>
          <HeroShowcase lang={lang} />
          <TopHighlightsGrid lang={lang} />
          <VisualShowcase lang={lang} />
          <AboutGrid lang={lang} />
          <FeatureSections lang={lang} />
          <HowItWorksSection lang={lang} />
          <CtaAndFooter lang={lang} />
        </main>
      </div>
    </MotionConfig>
  );
}
