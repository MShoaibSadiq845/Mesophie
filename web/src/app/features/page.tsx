'use client';

import React from 'react';
import Link from 'next/link';
import {
  PenTool,
  Sparkles,
  Clock,
  BarChart3,
  ShieldCheck,
  ScanText,
  ArrowRight,
  CheckCircle2,
} from 'lucide-react';
import { InfoPageShell } from '@/components/landing/info-page-shell';
import { FadeUp, StaggerContainer, StaggerItem } from '@/components/motion/ScrollReveal';

export default function FeaturesPage() {
  const features = [
    {
      icon: <PenTool className="h-5 w-5" />,
      title: 'iPad & Stylus Handwriting Canvas',
      desc: 'Pressure-sensitive digital ink powered by Pointer Events and perfect-freehand. Students write naturally with Apple Pencil or Wacom stylus, erase effortlessly, undo/redo, or switch to keyboard typing anytime.',
      bullets: ['Zero-lag Apple Pencil strokes', '4-second automatic MongoDB autosave', 'Seamless Pen + Keyboard mode'],
    },
    {
      icon: <ScanText className="h-5 w-5" />,
      title: 'MyScript iink OCR Recognition',
      desc: 'Convert handwritten paragraphs into clean digital text in English or German with a single tap, preserving the student’s original ink alongside the recognized draft.',
      bullets: ['English & German language models', 'Collapsible Recognized Text preview', 'One-click sync to text editor'],
    },
    {
      icon: <Sparkles className="h-5 w-5" />,
      title: 'Socratic AI Hint Coach',
      desc: 'Instead of writing essays for students, our AI tutor asks 1–2 guiding questions and offers a structural hint when a student pauses or clicks "Need a Hint?".',
      bullets: ['Strict no-essay-generation guardrail', 'Automatic PII Scrubber before AI calls', 'Encouragement + focus area tagging'],
    },
    {
      icon: <Clock className="h-5 w-5" />,
      title: 'Writing Process Replay',
      desc: 'Teachers can scrub through a student’s entire writing timeline—seeing every revision, pause duration, stroke count, and AI hint requested from start to submission.',
      bullets: ['Interactive timeline slider & Play mode', 'Pause & revision pattern visibility', 'Supports authentic authorship'],
    },
    {
      icon: <BarChart3 className="h-5 w-5" />,
      title: 'Post-Submission Learning Analytics',
      desc: 'Automatic error pattern detection tracks recurring weaknesses in Argumentation, Structure, Grammar, and Critical Thinking across assignments.',
      bullets: ['Visual competency scores', 'Recurring error bar charts', 'Actionable AI summary reports'],
    },
    {
      icon: <ShieldCheck className="h-5 w-5" />,
      title: 'EU GDPR Privacy by Design',
      desc: 'Built for European schools from day one: pseudonymized student logins (no emails), Frankfurt hosting, one-click JSON export, and permanent Right to Erasure.',
      bullets: ['GDPR Article 17 & 20 compliant', 'Class Code + Pseudonym ID access', 'Zero third-party ad or AI training'],
    },
  ];

  return (
    <InfoPageShell
      badge="Product Features"
      title="Everything built into Mesophia."
      titleDe="Alle Funktionen von Mesophia im Überblick."
      subtitle="A calm, paper-like writing studio combining natural handwriting, Socratic AI guidance, teacher process replay, and strict European data privacy."
      subtitleDe="Ein ruhiges Schreibstudio, das Handschrift, sokratische KI-Impulse, Prozess-Replay und strengen EU-Datenschutz vereint."
    >
      {() => (
        <>
          <StaggerContainer className="grid grid-cols-1 md:grid-cols-2 gap-6" staggerDelay={0.08}>
            {features.map((f) => (
              <StaggerItem key={f.title}>
                <div className="h-full rounded-3xl border border-[#DDD5C5] bg-[#F5F1E8]/60 p-6 sm:p-7 space-y-4 hover:border-[#C89D3C]/60 transition-colors">
                  <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-[#0F3D2E] text-[#FBF9F5]">
                    {f.icon}
                  </div>
                  <h2 className="text-xl font-semibold text-[#0F3D2E]">{f.title}</h2>
                  <p className="text-sm leading-relaxed text-[#5C6660]">{f.desc}</p>
                  <ul className="space-y-1.5 pt-1">
                    {f.bullets.map((b) => (
                      <li key={b} className="flex items-center gap-2 text-xs font-medium text-[#1C2420]">
                        <CheckCircle2 className="h-3.5 w-3.5 text-[#C89D3C] shrink-0" />
                        {b}
                      </li>
                    ))}
                  </ul>
                </div>
              </StaggerItem>
            ))}
          </StaggerContainer>

          <FadeUp className="flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-[#DDD5C5] bg-[#F5F1E8] p-6">
            <div>
              <h3 className="text-base font-semibold text-[#0F3D2E]">Want to see it live?</h3>
              <p className="text-xs text-[#5C6660] mt-0.5">
                Explore the interactive demo classroom BIO-10A in seconds.
              </p>
            </div>
            <Link
              href="/demo"
              className="inline-flex items-center gap-2 rounded-xl bg-[#0F3D2E] px-5 py-2.5 text-sm font-medium text-[#FBF9F5] hover:bg-[#0A2A1F] transition-colors"
            >
              Try Demo Classroom <ArrowRight className="h-4 w-4" />
            </Link>
          </FadeUp>
        </>
      )}
    </InfoPageShell>
  );
}
