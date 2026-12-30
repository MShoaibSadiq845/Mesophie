'use client';

import React, { useEffect, useRef, useState } from 'react';
import Link from 'next/link';
import { AnimatePresence, motion, useScroll, useTransform } from 'framer-motion';
import { api } from '@/lib/api';
import {
  ArrowRight,
  PenTool,
  Sparkles,
  LayoutDashboard,
  ShieldCheck,
  Eraser,
  ScanText,
  Undo2,
  CheckCircle2,
  Lock,
  Server,
  Clock,
} from 'lucide-react';

type TabKey = 'canvas' | 'ai' | 'teacher' | 'gdpr';

const EDITORIAL_EASE = [0.22, 1, 0.36, 1] as const;

export function HeroShowcase({ lang }: { lang: 'en' | 'de' }) {
  const [activeTab, setActiveTab] = useState<TabKey>('canvas');
  const [liveStats, setLiveStats] = useState<{
    totalStudents: number;
    submittedEssays: number;
    avgProgressPercent: number;
    totalRevisions: number;
    pausesDetected: number;
    totalAiHints: number;
  } | null>(null);
  const heroRef = useRef<HTMLElement | null>(null);

  useEffect(() => {
    api
      .get('/analytics/public-stats')
      .then((res) => setLiveStats(res.data))
      .catch(() => {
        setLiveStats({
          totalStudents: 0,
          submittedEssays: 0,
          avgProgressPercent: 0,
          totalRevisions: 0,
          pausesDetected: 0,
          totalAiHints: 0,
        });
      });
  }, []);

  const { scrollYProgress } = useScroll({
    target: heroRef,
    offset: ['start start', 'end start'],
  });

  // Gentle GPU parallax lift on hero text & subtle scale/depth shift on showcase
  const heroTextY = useTransform(scrollYProgress, [0, 1], [0, -40]);
  const showcaseScale = useTransform(scrollYProgress, [0, 0.6], [1, 1.03]);

  const tabs: { key: TabKey; label: string; icon: React.ReactNode }[] = [
    { key: 'canvas', label: lang === 'de' ? 'Handschrift-Canvas' : 'Handwriting Canvas', icon: <PenTool className="h-4 w-4" /> },
    { key: 'ai', label: lang === 'de' ? 'KI-Feedback' : 'AI Feedback', icon: <Sparkles className="h-4 w-4" /> },
    { key: 'teacher', label: lang === 'de' ? 'Lehrkräfte-Dashboard' : 'Teacher Dashboard', icon: <LayoutDashboard className="h-4 w-4" /> },
    { key: 'gdpr', label: lang === 'de' ? 'DSGVO-Datenschutz' : 'GDPR Privacy', icon: <ShieldCheck className="h-4 w-4" /> },
  ];

  return (
    <section
      ref={heroRef}
      className="relative bg-[#F5F1E8] pt-10 pb-14 sm:pt-14 sm:pb-20 lg:pt-16 lg:pb-24"
    >
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        {/* Mesophia Banner Card */}
        <motion.div
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.7, ease: EDITORIAL_EASE }}
          className="mb-8 sm:mb-10 overflow-hidden rounded-3xl border border-[#C89D3C]/30 shadow-sm bg-[#FBF9F5]"
        >
          <img
            src="/images/mesophia-banner.jpg"
            alt="Mesophia — KI-gestützte Schreibförderung. Writing is the Beginning of Becoming."
            className="w-full h-auto object-cover max-h-[300px]"
          />
        </motion.div>

        {/* Centered Headline Block with Staggered Entrance + Scroll Parallax */}
        <motion.div style={{ y: heroTextY }} className="mx-auto max-w-3xl text-center">
          <motion.div
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.55, delay: 0.08, ease: EDITORIAL_EASE }}
            className="mb-5 inline-flex items-center gap-2 rounded-full border border-[#C89D3C]/45 bg-[#C89D3C]/12 px-3.5 py-1 text-xs font-medium text-[#0F3D2E]"
          >
            <span className="h-1.5 w-1.5 rounded-full bg-[#C89D3C]" />
            KI-gestützte Schreibförderung • Built for EU Schools
          </motion.div>

          <motion.h1
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.65, delay: 0.18, ease: EDITORIAL_EASE }}
            className="text-3xl sm:text-5xl lg:text-6xl font-semibold tracking-tight text-[#0F3D2E] leading-[1.1]"
          >
            {lang === 'de'
              ? 'Schreiben ist der Anfang des Werdens.'
              : 'Writing is the Beginning of Becoming.'}
          </motion.h1>

          <motion.div
            initial={{ opacity: 0, scaleX: 0 }}
            animate={{ opacity: 1, scaleX: 1 }}
            transition={{ duration: 0.5, delay: 0.28, ease: EDITORIAL_EASE }}
            className="mx-auto my-5 h-0.5 w-20 rounded-full bg-[#C89D3C]"
          />

          <motion.p
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.3, ease: EDITORIAL_EASE }}
            className="mx-auto max-w-2xl text-sm sm:text-base lg:text-lg leading-relaxed text-[#5C6660]"
          >
            {lang === 'de'
              ? 'Das KI-gestützte Handschrift- und Schreibstudio, das kritisches Denken fördert — gehostet in EU-Central mit vollständigem DSGVO-Datenschutz.'
              : 'The AI-powered handwriting and writing studio that helps students build critical thinking—hosted in EU-Central with full GDPR privacy.'}
          </motion.p>

          <motion.div
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.4, ease: EDITORIAL_EASE }}
            className="mt-8 flex flex-col sm:flex-row items-center justify-center gap-3"
          >
            <Link
              href="/login"
              className="w-full sm:w-auto inline-flex items-center justify-center gap-2 rounded-xl bg-[#0F3D2E] px-6 py-3.5 text-sm font-medium text-[#FBF9F5] shadow-sm hover:bg-[#0A2A1F] hover:-translate-y-0.5 transition-all"
            >
              {lang === 'de' ? 'Lehrkräfte-Login' : 'Teacher Login'}
              <ArrowRight className="h-4 w-4" />
            </Link>
            <Link
              href="/student-join"
              className="w-full sm:w-auto inline-flex items-center justify-center gap-2 rounded-xl border border-[#DDD5C5] bg-[#FBF9F5] px-6 py-3.5 text-sm font-medium text-[#0F3D2E] hover:border-[#C89D3C]/60 hover:bg-[#ECE6D9]/60 hover:-translate-y-0.5 transition-all"
            >
              <ShieldCheck className="h-4 w-4 text-[#0F3D2E]" />
              {lang === 'de'
                ? 'Ich bin Schüler:in (Klassencode)'
                : "I'm a Student (Join with Class Code)"}
            </Link>
          </motion.div>
        </motion.div>

        {/* Interactive Tabbed Product Showcase */}
        <motion.div
          id="showcase"
          style={{ scale: showcaseScale }}
          initial={{ opacity: 0, y: 24 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.7, delay: 0.48, ease: EDITORIAL_EASE }}
          className="mt-12 sm:mt-16 scroll-mt-24"
        >
          <div className="overflow-x-auto pb-2 -mx-4 px-4 sm:mx-0 sm:px-0">
            <div className="mx-auto flex w-max items-center gap-1.5 rounded-2xl border border-[#DDD5C5] bg-[#FBF9F5] p-1.5 shadow-sm">
              {tabs.map((tab) => {
                const active = activeTab === tab.key;
                return (
                  <button
                    key={tab.key}
                    type="button"
                    onClick={() => setActiveTab(tab.key)}
                    className={`relative inline-flex items-center gap-2 whitespace-nowrap rounded-xl px-4 py-2 text-xs sm:text-sm font-medium transition-colors focus:outline-none ${
                      active ? 'text-[#FBF9F5]' : 'text-[#5C6660] hover:text-[#0F3D2E]'
                    }`}
                  >
                    {active && (
                      <motion.span
                        layoutId="hero-showcase-tab"
                        transition={{ type: 'spring', stiffness: 360, damping: 32 }}
                        className="absolute inset-0 rounded-xl bg-[#0F3D2E] shadow-sm"
                      />
                    )}
                    <span className="relative z-10 inline-flex items-center gap-2">
                      {tab.icon}
                      {tab.label}
                    </span>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Sleek Tablet Frame Mockup */}
          <div className="mt-6 rounded-3xl border border-[#DDD5C5] bg-[#143627] p-2.5 sm:p-4 shadow-xl shadow-[#0F3D2E]/10">
            <div className="rounded-2xl bg-[#FBF9F5] overflow-hidden">
              {/* Mockup Header Bar */}
              <div className="flex items-center justify-between border-b border-[#DDD5C5] bg-[#F5F1E8] px-4 py-2.5 text-xs text-[#5C6660]">
                <div className="flex items-center gap-2">
                  <span className="h-2.5 w-2.5 rounded-full bg-[#DDD5C5]" />
                  <span className="h-2.5 w-2.5 rounded-full bg-[#DDD5C5]" />
                  <span className="h-2.5 w-2.5 rounded-full bg-[#C89D3C]" />
                  <span className="ml-2 font-medium text-[#0F3D2E] hidden sm:inline">
                    Mesophia Studio · BIO-10A · Student_04
                  </span>
                </div>
                <span className="rounded-full bg-[#0F3D2E]/10 px-2.5 py-0.5 text-[11px] font-medium text-[#0F3D2E]">
                  EU-Central · Saved
                </span>
              </div>

              {/* Animated Tab Content */}
              <AnimatePresence mode="wait">
                {activeTab === 'canvas' && (
                  <motion.div
                    key="canvas"
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -8 }}
                    transition={{ duration: 0.25, ease: EDITORIAL_EASE }}
                    className="p-5 sm:p-8 space-y-5"
                  >
                    <div className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-[#DDD5C5] bg-[#F5F1E8] p-2.5">
                      <div className="flex items-center gap-1.5">
                        <span className="inline-flex items-center gap-1.5 rounded-lg bg-[#0F3D2E] px-3 py-1.5 text-xs font-medium text-[#FBF9F5]">
                          <PenTool className="h-3.5 w-3.5" /> Pen
                        </span>
                        <span className="inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs text-[#5C6660]">
                          <Eraser className="h-3.5 w-3.5" /> Eraser
                        </span>
                        <span className="inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs text-[#5C6660]">
                          <Undo2 className="h-3.5 w-3.5" /> Undo
                        </span>
                        <span className="hidden sm:inline-flex items-center gap-1.5 rounded-lg border border-[#DDD5C5] bg-[#FBF9F5] px-3 py-1.5 text-xs text-[#1C2420]">
                          <ScanText className="h-3.5 w-3.5" /> Convert to Text
                        </span>
                      </div>
                      <span className="inline-flex items-center gap-1.5 rounded-lg bg-[#C89D3C]/18 px-3 py-1.5 text-xs font-semibold text-[#0F3D2E]">
                        <Sparkles className="h-3.5 w-3.5 text-[#C89D3C]" /> Need a Hint?
                      </span>
                    </div>
                    <div className="grid grid-cols-1 lg:grid-cols-3 gap-5">
                      <div
                        className="lg:col-span-2 rounded-2xl border border-[#DDD5C5] bg-[#FBF9F5] p-6 min-h-[220px]"
                        style={{
                          backgroundImage: 'linear-gradient(to bottom, transparent 35px, #E8E1D3 36px)',
                          backgroundSize: '100% 36px',
                        }}
                      >
                        <p className="font-serif italic text-xl sm:text-2xl text-[#0F3D2E] leading-9">
                          Gene editing opens remarkable doors for treating inherited diseases.
                        </p>
                        <p className="font-serif italic text-xl sm:text-2xl text-[#5C6660] leading-9 mt-2">
                          However, applying it to enhance traits raises important ethical questions...
                        </p>
                      </div>
                      <div className="rounded-2xl border border-[#C89D3C]/35 bg-[#F5F1E8] p-4 space-y-2.5">
                        <p className="text-xs font-semibold text-[#0F3D2E] inline-flex items-center gap-1.5">
                          <Sparkles className="h-3.5 w-3.5 text-[#C89D3C]" /> Socratic Tutor
                        </p>
                        <p className="text-xs text-[#1C2420] leading-relaxed">
                          &ldquo;What is the strongest counter-argument someone could raise against your claim?&rdquo;
                        </p>
                        <p className="rounded-lg bg-[#FBF9F5] p-2.5 text-[11px] text-[#5C6660] border border-[#DDD5C5]">
                          <strong className="text-[#0F3D2E]">Hint:</strong> Connect your next paragraph back to your thesis.
                        </p>
                      </div>
                    </div>
                  </motion.div>
                )}

                {activeTab === 'ai' && (
                  <motion.div
                    key="ai"
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -8 }}
                    transition={{ duration: 0.25, ease: EDITORIAL_EASE }}
                    className="p-6 sm:p-10 grid grid-cols-1 md:grid-cols-2 gap-6 items-center"
                  >
                    <div className="space-y-3">
                      <span className="inline-flex items-center gap-1.5 rounded-full bg-[#C89D3C]/18 px-3 py-1 text-xs font-semibold text-[#0F3D2E]">
                        Socratic Guardrail Active
                      </span>
                      <h3 className="text-xl font-semibold text-[#0F3D2E]">
                        Guiding questions — never finished essays.
                      </h3>
                      <p className="text-sm text-[#5C6660] leading-relaxed">
                        Every draft passes through our GDPR PII Scrubber before reaching the EU AI agent. Students receive 1–2 thoughtful questions that spark deeper reasoning.
                      </p>
                    </div>
                    <div className="rounded-2xl border border-[#DDD5C5] bg-[#F5F1E8] p-5 space-y-3">
                      <div className="flex items-center justify-between text-xs">
                        <span className="font-semibold text-[#0F3D2E]">Critical Thinking Nudge</span>
                        <span className="text-[#0F3D2E] bg-[#0F3D2E]/10 px-2 py-0.5 rounded-full text-[10px]">
                          PII Scrubbed
                        </span>
                      </div>
                      <ul className="space-y-2 text-xs text-[#1C2420] list-disc pl-4">
                        <li>Which real-world example best supports your main thesis?</li>
                        <li>How would you respond to someone who holds the opposite view?</li>
                      </ul>
                      <div className="border-t border-[#DDD5C5] pt-2.5 text-[11px] text-[#5C6660]">
                        Structure hint: Try Claim → Evidence → Counter-argument.
                      </div>
                    </div>
                  </motion.div>
                )}

                {activeTab === 'teacher' && (
                  <motion.div
                    key="teacher"
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -8 }}
                    transition={{ duration: 0.25, ease: EDITORIAL_EASE }}
                    className="p-6 sm:p-10 space-y-5"
                  >
                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                      {[
                        {
                          label: 'Total Students',
                          value: liveStats ? String(liveStats.totalStudents) : '—',
                        },
                        {
                          label: 'Submitted Essays',
                          value: liveStats ? String(liveStats.submittedEssays) : '—',
                        },
                        {
                          label: 'Avg. Progress',
                          value: liveStats ? `${liveStats.avgProgressPercent}%` : '—',
                        },
                      ].map((s) => (
                        <div key={s.label} className="rounded-2xl border border-[#DDD5C5] bg-[#F5F1E8] p-4">
                          <p className="text-xs text-[#5C6660]">{s.label}</p>
                          <p className="mt-1 text-2xl font-semibold text-[#0F3D2E]">{s.value}</p>
                        </div>
                      ))}
                    </div>
                    <div className="rounded-2xl border border-[#DDD5C5] bg-[#F5F1E8] p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                      <div>
                        <p className="text-sm font-semibold text-[#0F3D2E]">Writing Process Replay · Live Studio</p>
                        <p className="text-xs text-[#5C6660] inline-flex items-center gap-2 mt-1">
                          <Clock className="h-3.5 w-3.5" />
                          {liveStats
                            ? `${liveStats.totalRevisions} revisions · ${liveStats.pausesDetected} pauses detected · ${liveStats.totalAiHints} Socratic hints`
                            : 'Loading live studio metrics...'}
                        </p>
                      </div>
                      <Link
                        href="/login"
                        className="rounded-lg bg-[#0F3D2E] px-3 py-1.5 text-xs font-medium text-[#FBF9F5] hover:bg-[#0A2A1F] transition-colors w-fit"
                      >
                        Play Timeline
                      </Link>
                    </div>
                  </motion.div>
                )}

                {activeTab === 'gdpr' && (
                  <motion.div
                    key="gdpr"
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -8 }}
                    transition={{ duration: 0.25, ease: EDITORIAL_EASE }}
                    className="p-6 sm:p-10 grid grid-cols-1 sm:grid-cols-3 gap-4"
                  >
                    {[
                      { icon: <Server className="h-5 w-5" />, title: 'Frankfurt Hosting', desc: 'EU-Central data residency with strict isolation.' },
                      { icon: <Lock className="h-5 w-5" />, title: 'Zero Student Emails', desc: 'Anonymous class codes & pseudonym IDs only.' },
                      { icon: <CheckCircle2 className="h-5 w-5" />, title: 'Art. 17 & 20 Ready', desc: 'One-click JSON export & permanent hard delete.' },
                    ].map((item) => (
                      <div key={item.title} className="rounded-2xl border border-[#DDD5C5] bg-[#F5F1E8] p-5 space-y-2">
                        <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#0F3D2E] text-[#FBF9F5]">
                          {item.icon}
                        </div>
                        <h4 className="text-sm font-semibold text-[#0F3D2E]">{item.title}</h4>
                        <p className="text-xs text-[#5C6660] leading-relaxed">{item.desc}</p>
                      </div>
                    ))}
                  </motion.div>
                )}
              </AnimatePresence>
            </div>
          </div>
        </motion.div>
      </div>
    </section>
  );
}
