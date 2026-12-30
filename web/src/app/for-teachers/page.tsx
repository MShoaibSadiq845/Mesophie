'use client';

import React from 'react';
import Link from 'next/link';
import {
  Users,
  FileText,
  AlarmClock,
  BarChart3,
  Clock,
  ArrowRight,
  CheckCircle2,
} from 'lucide-react';
import { InfoPageShell } from '@/components/landing/info-page-shell';
import { StaggerContainer, StaggerItem, FadeUp } from '@/components/motion/ScrollReveal';

export default function ForTeachersPage() {
  const capabilities = [
    {
      icon: <Users className="h-5 w-5" />,
      title: '1-Click Pseudonymized Classrooms',
      desc: 'Create classes with custom or auto-generated join codes (e.g., BIO-10A) and bulk-generate anonymous student IDs in seconds—zero student onboarding friction.',
    },
    {
      icon: <FileText className="h-5 w-5" />,
      title: 'Flexible Essay Assignments & Rubrics',
      desc: 'Set prompts in English or German, target word counts, grading rubric weights, and exact date/time deadlines (with built-in past-date protection).',
    },
    {
      icon: <AlarmClock className="h-5 w-5" />,
      title: 'Real-Time "Due Soon" Monitoring',
      desc: 'Track assignments within 2 hours of their deadline with live countdowns and sidebar alert badges so nothing slips through the cracks.',
    },
    {
      icon: <Clock className="h-5 w-5" />,
      title: 'Writing Process Replay',
      desc: 'Replay how each student drafted their essay step-by-step—including pauses, deletions, MyScript OCR conversions, and Socratic AI hints used.',
    },
    {
      icon: <BarChart3 className="h-5 w-5" />,
      title: 'Competency & Error Pattern Analytics',
      desc: 'Spot recurring class-wide or individual patterns in Argumentation, Structure, Grammar, and Critical Thinking immediately after submission.',
    },
  ];

  return (
    <InfoPageShell
      badge="For Teachers"
      title="Designed for educators who care about how students think."
      titleDe="Entwickelt für Lehrkräfte, die echte Schreibprozesse fördern."
      subtitle="Manage classes without collecting student emails, assign bilingual essays, and inspect authentic writing process timelines."
      subtitleDe="Klassen ohne Schüler-E-Mails verwalten, Schreibprozesse nachvollziehen und gezielt fördern."
    >
      {() => (
        <>
          <StaggerContainer className="grid grid-cols-1 md:grid-cols-2 gap-6" staggerDelay={0.08}>
            {capabilities.map((c) => (
              <StaggerItem key={c.title}>
                <div className="h-full rounded-3xl border border-[#DDD5C5] bg-[#F5F1E8]/60 p-6 space-y-3 hover:border-[#C89D3C]/60 transition-colors">
                  <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#0F3D2E] text-[#FBF9F5]">
                    {c.icon}
                  </div>
                  <h2 className="text-lg font-semibold text-[#0F3D2E]">{c.title}</h2>
                  <p className="text-sm leading-relaxed text-[#5C6660]">{c.desc}</p>
                </div>
              </StaggerItem>
            ))}
          </StaggerContainer>

          <FadeUp className="rounded-3xl border border-[#C89D3C]/40 bg-[#F5F1E8] p-6 sm:p-8 space-y-4">
            <h3 className="text-lg font-semibold text-[#0F3D2E]">
              Why teachers switch to Mesophia
            </h3>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 text-xs text-[#1C2420]">
              {[
                'Zero student email collection required',
                'AI never writes essays for students',
                'Full GDPR Art. 17 & 20 export/erasure',
              ].map((point) => (
                <div key={point} className="flex items-center gap-2 rounded-xl bg-[#FBF9F5] border border-[#DDD5C5] p-3">
                  <CheckCircle2 className="h-4 w-4 text-[#0F3D2E] shrink-0" />
                  <span>{point}</span>
                </div>
              ))}
            </div>
            <div className="pt-2">
              <Link
                href="/login"
                className="inline-flex items-center gap-2 rounded-xl bg-[#0F3D2E] px-5 py-2.5 text-sm font-medium text-[#FBF9F5] hover:bg-[#0A2A1F] transition-colors"
              >
                Teacher Login <ArrowRight className="h-4 w-4" />
              </Link>
            </div>
          </FadeUp>
        </>
      )}
    </InfoPageShell>
  );
}
