'use client';

import React from 'react';
import Link from 'next/link';
import { Users, PenTool, Sparkles, Clock, ArrowRight } from 'lucide-react';
import { InfoPageShell } from '@/components/landing/info-page-shell';
import { StaggerContainer, StaggerItem, FadeUp } from '@/components/motion/ScrollReveal';

export default function HowItWorksPage() {
  const steps = [
    {
      step: 'Step 01',
      icon: <Users className="h-5 w-5" />,
      title: 'Teacher creates a classroom & pseudonym IDs',
      desc: 'Sign in as a teacher, create a class (e.g., Biology & Ethics · BIO-10A), and generate anonymous student codes like Student_01 through Student_25. No student email addresses or real names are ever collected.',
    },
    {
      step: 'Step 02',
      icon: <PenTool className="h-5 w-5" />,
      title: 'Students join & write naturally',
      desc: 'Students open Student Access, enter the Class Code and their Pseudonym ID, and pick an assignment. They can write by hand with an Apple Pencil / stylus or type via keyboard—every stroke and edit autosaves every 4 seconds.',
    },
    {
      step: 'Step 03',
      icon: <Sparkles className="h-5 w-5" />,
      title: 'Socratic AI guidance without spoilers',
      desc: 'When stuck, students tap "Need a Hint?". Our PII Scrubber removes any accidental personal details, and the Socratic AI Coach returns 1–2 guiding questions plus a structural hint—never writing sentences for them.',
    },
    {
      step: 'Step 04',
      icon: <Clock className="h-5 w-5" />,
      title: 'Teachers review the Writing Process Replay',
      desc: 'After submission, teachers inspect not just the final essay, but a full timeline slider of drafts, pauses, OCR conversions, AI hints, and automated recurring error analytics.',
    },
  ];

  return (
    <InfoPageShell
      badge="Workflow"
      title="How Mesophia works in 4 clear steps."
      titleDe="So funktioniert Mesophia in 4 Schritten."
      subtitle="From pseudonymized classroom setup to live handwriting, Socratic AI coaching, and teacher process replay."
      subtitleDe="Von der pseudonymisierten Klasse bis zum KI-gestützten Schreiben und Prozess-Replay."
    >
      {() => (
        <>
          <StaggerContainer className="space-y-5" staggerDelay={0.1}>
            {steps.map((s) => (
              <StaggerItem key={s.step}>
                <div className="rounded-3xl border border-[#DDD5C5] bg-[#F5F1E8]/65 p-6 sm:p-8 flex flex-col sm:flex-row gap-5 items-start">
                  <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-[#0F3D2E] text-[#FBF9F5]">
                    {s.icon}
                  </div>
                  <div className="space-y-2">
                    <span className="text-xs font-semibold uppercase tracking-wider text-[#C89D3C]">
                      {s.step}
                    </span>
                    <h2 className="text-xl font-semibold text-[#0F3D2E]">{s.title}</h2>
                    <p className="text-sm leading-relaxed text-[#5C6660]">{s.desc}</p>
                  </div>
                </div>
              </StaggerItem>
            ))}
          </StaggerContainer>

          <FadeUp className="flex flex-wrap gap-3">
            <Link
              href="/login"
              className="inline-flex items-center gap-2 rounded-xl bg-[#0F3D2E] px-5 py-3 text-sm font-medium text-[#FBF9F5] hover:bg-[#0A2A1F] transition-colors"
            >
              Teacher Login <ArrowRight className="h-4 w-4" />
            </Link>
            <Link
              href="/student-join"
              className="inline-flex items-center gap-2 rounded-xl border border-[#DDD5C5] bg-[#F5F1E8] px-5 py-3 text-sm font-medium text-[#0F3D2E] hover:bg-[#ECE6D9] transition-colors"
            >
              Student Class Code Login
            </Link>
          </FadeUp>
        </>
      )}
    </InfoPageShell>
  );
}
