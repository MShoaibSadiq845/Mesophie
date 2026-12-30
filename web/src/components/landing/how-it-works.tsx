'use client';

import React from 'react';
import { motion } from 'framer-motion';
import { Users, PenTool, Sparkles } from 'lucide-react';
import { FadeUp, StaggerContainer, StaggerItem } from '@/components/motion/ScrollReveal';

const EDITORIAL_EASE = [0.22, 1, 0.36, 1] as const;

export function HowItWorksSection({ lang }: { lang: 'en' | 'de' }) {
  const steps = [
    {
      num: '01',
      icon: <Users className="h-5 w-5" />,
      title: lang === 'de' ? 'Klasse erstellen & Code teilen' : 'Create a classroom & share a code',
      desc:
        lang === 'de'
          ? 'Lehrkräfte erstellen eine Klasse (z. B. BIO-10A) und anonyme Pseudonym-IDs — ganz ohne E-Mail.'
          : 'Teachers create a classroom (e.g., BIO-10A) and generate pseudonym IDs — no student emails needed.',
    },
    {
      num: '02',
      icon: <PenTool className="h-5 w-5" />,
      title: lang === 'de' ? 'Handschriftlich oder digital schreiben' : 'Write by hand or type in the studio',
      desc:
        lang === 'de'
          ? 'Schüler:innen schreiben mit Apple Pencil oder Tastatur mit automatischem Autosave alle 4 Sekunden.'
          : 'Students write with Apple Pencil, stylus, or keyboard with live autosave and revision tracking.',
    },
    {
      num: '03',
      icon: <Sparkles className="h-5 w-5" />,
      title: lang === 'de' ? 'KI-Impulse & Fortschritt verfolgen' : 'Get AI-guided feedback & track progress',
      desc:
        lang === 'de'
          ? 'Erhalte sokratische Hinweise und verfolge Schreibprozesse im Lehrkräfte-Replay.'
          : 'Receive Socratic hints and review full writing process timelines in the teacher dashboard.',
    },
  ];

  return (
    <section
      id="how-it-works"
      className="py-12 sm:py-16 lg:py-24 bg-[#ECE6D9]/65 border-y border-[#DDD5C5] scroll-mt-16"
    >
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <FadeUp className="mx-auto max-w-2xl text-center mb-12">
          <p className="text-xs font-semibold uppercase tracking-widest text-[#C89D3C]">
            {lang === 'de' ? 'So funktioniert es' : 'How it Works'}
          </p>
          <h2 className="mt-2 text-2xl sm:text-4xl font-semibold tracking-tight text-[#0F3D2E]">
            {lang === 'de' ? 'In 3 einfachen Schritten im Unterricht' : 'Ready for your classroom in 3 steps'}
          </h2>
        </FadeUp>

        <div className="relative">
          {/* Self-drawing horizontal connecting progress line (desktop) */}
          <motion.div
            aria-hidden="true"
            initial={{ scaleX: 0 }}
            whileInView={{ scaleX: 1 }}
            viewport={{ once: true, amount: 0.4 }}
            transition={{ duration: 0.9, delay: 0.15, ease: EDITORIAL_EASE }}
            style={{ transformOrigin: '0% 50%' }}
            className="hidden md:block absolute top-11 left-[16%] right-[16%] h-0.5 bg-gradient-to-r from-[#0F3D2E]/30 via-[#C89D3C] to-[#0F3D2E]/30"
          />

          <StaggerContainer
            staggerDelay={0.15}
            className="relative z-10 grid grid-cols-1 md:grid-cols-3 gap-6"
          >
            {steps.map((step) => (
              <StaggerItem key={step.num}>
                <motion.div
                  whileHover={{ y: -4 }}
                  transition={{ duration: 0.25 }}
                  className="h-full rounded-3xl border border-[#DDD5C5] bg-[#FBF9F5] p-6 sm:p-7 shadow-sm hover:border-[#C89D3C]/70 hover:shadow-md transition-colors"
                >
                  <div className="flex items-center justify-between mb-5">
                    <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-[#0F3D2E] text-[#FBF9F5] shadow-sm">
                      {step.icon}
                    </div>
                    <span className="text-2xl font-semibold text-[#C89D3C]">{step.num}</span>
                  </div>
                  <h3 className="text-base font-semibold text-[#0F3D2E]">{step.title}</h3>
                  <p className="mt-2 text-sm leading-relaxed text-[#5C6660]">{step.desc}</p>
                </motion.div>
              </StaggerItem>
            ))}
          </StaggerContainer>
        </div>
      </div>
    </section>
  );
}
