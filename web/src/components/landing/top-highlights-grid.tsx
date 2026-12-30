'use client';

import React from 'react';
import Link from 'next/link';
import { motion } from 'framer-motion';
import { PenTool, Sparkles, Clock, ShieldCheck, ArrowUpRight } from 'lucide-react';
import { StaggerContainer, StaggerItem, FadeUp } from '@/components/motion/ScrollReveal';

export function TopHighlightsGrid({ lang }: { lang: 'en' | 'de' }) {
  const highlights = [
    {
      icon: <PenTool className="h-5 w-5" />,
      metric: '4s Autosave',
      title: lang === 'de' ? 'iPad & Stift zuerst' : 'iPad & Stylus First',
      desc:
        lang === 'de'
          ? 'Flüssige Apple-Pencil-Tinte mit MyScript-Texterkennung.'
          : 'Smooth Apple Pencil ink with instant MyScript text conversion.',
      href: '/handwriting-canvas',
    },
    {
      icon: <Sparkles className="h-5 w-5" />,
      metric: 'No Auto-Answers',
      title: lang === 'de' ? 'Sokratische KI' : 'Socratic AI Coach',
      desc:
        lang === 'de'
          ? '1–2 gezielte Leitfragen statt fertiger Aufsätze.'
          : '1–2 guiding questions and structural hints—never finished essays.',
      href: '/features',
    },
    {
      icon: <Clock className="h-5 w-5" />,
      metric: 'Full Timeline',
      title: lang === 'de' ? 'Schreibprozess-Replay' : 'Process Replay',
      desc:
        lang === 'de'
          ? 'Pausen, Überarbeitungen und KI-Impulse im Überblick.'
          : 'Inspect every draft, pause, and revision from start to submit.',
      href: '/for-teachers',
    },
    {
      icon: <ShieldCheck className="h-5 w-5" />,
      metric: 'EU-Central',
      title: lang === 'de' ? 'DSGVO ohne E-Mail' : 'Zero-Email GDPR',
      desc:
        lang === 'de'
          ? 'Klassencode + Pseudonym-ID, gehostet in Frankfurt.'
          : 'Class Code + Pseudonym ID access with Frankfurt data residency.',
      href: '/privacy',
    },
  ];

  return (
    <section className="py-10 sm:py-14 bg-[#FBF9F5] border-t border-[#DDD5C5]">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 space-y-8">
        <FadeUp className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
          <div>
            <p className="text-xs font-semibold uppercase tracking-widest text-[#C89D3C]">
              {lang === 'de' ? 'Warum Mesophia' : 'Why Mesophia'}
            </p>
            <h2 className="mt-1.5 text-xl sm:text-3xl font-semibold tracking-tight text-[#0F3D2E]">
              {lang === 'de'
                ? 'Vier Säulen für besseres Schreiben'
                : 'Four pillars built for modern classrooms'}
            </h2>
          </div>
          <Link
            href="/features"
            className="inline-flex items-center gap-1 text-xs font-semibold text-[#0F3D2E] hover:text-[#C89D3C] transition-colors shrink-0"
          >
            {lang === 'de' ? 'Alle Funktionen ansehen' : 'Explore all features'}
            <ArrowUpRight className="h-3.5 w-3.5" />
          </Link>
        </FadeUp>

        <StaggerContainer
          staggerDelay={0.08}
          className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5"
        >
          {highlights.map((item) => (
            <StaggerItem key={item.title}>
              <Link href={item.href} className="block h-full group">
                <motion.div
                  whileHover={{ y: -4 }}
                  transition={{ duration: 0.22 }}
                  className="h-full rounded-2xl border border-[#DDD5C5] bg-[#F5F1E8]/75 p-5 shadow-sm hover:border-[#C89D3C]/70 hover:bg-[#FBF9F5] hover:shadow-md transition-all flex flex-col justify-between gap-4"
                >
                  <div className="space-y-3">
                    <div className="flex items-center justify-between gap-2">
                      <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#0F3D2E] text-[#FBF9F5]">
                        {item.icon}
                      </div>
                      <span className="rounded-full border border-[#C89D3C]/40 bg-[#C89D3C]/12 px-2.5 py-0.5 text-[10px] font-semibold text-[#0F3D2E]">
                        {item.metric}
                      </span>
                    </div>
                    <h3 className="text-base font-semibold text-[#0F3D2E] group-hover:text-[#0A2A1F]">
                      {item.title}
                    </h3>
                    <p className="text-xs sm:text-sm text-[#5C6660] leading-relaxed">
                      {item.desc}
                    </p>
                  </div>

                  <span className="inline-flex items-center gap-1 text-[11px] font-semibold text-[#0F3D2E] group-hover:text-[#C89D3C] transition-colors">
                    {lang === 'de' ? 'Details ansehen' : 'View details'}
                    <ArrowUpRight className="h-3 w-3" />
                  </span>
                </motion.div>
              </Link>
            </StaggerItem>
          ))}
        </StaggerContainer>
      </div>
    </section>
  );
}
