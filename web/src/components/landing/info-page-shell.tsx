'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { MotionConfig } from 'framer-motion';
import { ArrowLeft } from 'lucide-react';
import { LandingNavbar } from '@/components/landing/navbar';
import { CtaAndFooter } from '@/components/landing/cta-footer';
import { FadeUp } from '@/components/motion/ScrollReveal';

interface InfoPageShellProps {
  badge: string;
  title: string;
  titleDe?: string;
  subtitle: string;
  subtitleDe?: string;
  children: (lang: 'en' | 'de') => React.ReactNode;
}

export function InfoPageShell({
  badge,
  title,
  titleDe,
  subtitle,
  subtitleDe,
  children,
}: InfoPageShellProps) {
  const [lang, setLang] = useState<'en' | 'de'>('en');

  return (
    <MotionConfig reducedMotion="user">
      <div className="min-h-screen overflow-x-hidden bg-[#F5F1E8] text-[#1C2420]">
        <LandingNavbar
          lang={lang}
          onToggleLang={() => setLang((prev) => (prev === 'en' ? 'de' : 'en'))}
        />

        <main>
          {/* Page Header */}
          <section className="border-b border-[#DDD5C5] bg-gradient-to-b from-[#F5F1E8] to-[#FBF9F5] py-12 sm:py-16">
            <div className="mx-auto max-w-5xl px-4 sm:px-6 lg:px-8">
              <Link
                href="/"
                className="inline-flex items-center gap-1.5 text-xs font-medium text-[#5C6660] hover:text-[#0F3D2E] transition-colors mb-6"
              >
                <ArrowLeft className="h-3.5 w-3.5" />
                {lang === 'de' ? 'Zurück zur Startseite' : 'Back to Home'}
              </Link>

              <FadeUp>
                <div className="inline-flex items-center gap-2 rounded-full border border-[#C89D3C]/45 bg-[#C89D3C]/12 px-3.5 py-1 text-xs font-medium text-[#0F3D2E] mb-4">
                  <span className="h-1.5 w-1.5 rounded-full bg-[#C89D3C]" />
                  {badge}
                </div>
                <h1 className="text-3xl sm:text-4xl lg:text-5xl font-semibold tracking-tight text-[#0F3D2E] leading-tight">
                  {lang === 'de' && titleDe ? titleDe : title}
                </h1>
                <div className="my-5 h-0.5 w-16 rounded-full bg-[#C89D3C]" />
                <p className="max-w-3xl text-sm sm:text-base lg:text-lg leading-relaxed text-[#5C6660]">
                  {lang === 'de' && subtitleDe ? subtitleDe : subtitle}
                </p>
              </FadeUp>
            </div>
          </section>

          {/* Page Body */}
          <section className="py-12 sm:py-16 bg-[#FBF9F5]">
            <div className="mx-auto max-w-5xl px-4 sm:px-6 lg:px-8 space-y-12">
              {children(lang)}
            </div>
          </section>

          <CtaAndFooter lang={lang} />
        </main>
      </div>
    </MotionConfig>
  );
}
