'use client';

import React from 'react';
import Link from 'next/link';
import { ShieldCheck, FileJson, Trash2, Lock, ArrowRight } from 'lucide-react';
import { InfoPageShell } from '@/components/landing/info-page-shell';
import { StaggerContainer, StaggerItem, FadeUp } from '@/components/motion/ScrollReveal';

export default function PrivacyPolicyPage() {
  const pillars = [
    {
      icon: <ShieldCheck className="h-5 w-5" />,
      title: 'Data Minimization (Art. 5 GDPR)',
      desc: 'Students authenticate exclusively via Class Code + Pseudonym ID. No student email addresses, phone numbers, or real names are stored in our database.',
    },
    {
      icon: <Lock className="h-5 w-5" />,
      title: 'PII Scrubber Before AI Processing',
      desc: 'Before any student text is sent to an AI model for Socratic feedback, our server-side PII Scrubber masks emails, phone numbers, and self-introduced names.',
    },
    {
      icon: <FileJson className="h-5 w-5" />,
      title: 'Right to Data Portability (Art. 20 GDPR)',
      desc: 'Every user can download a complete, machine-readable JSON archive of their writing sessions, ink strokes, revision history, and AI hints in one click.',
    },
    {
      icon: <Trash2 className="h-5 w-5" />,
      title: 'Right to Erasure (Art. 17 GDPR)',
      desc: 'Clicking "Permanently Erase My Data" triggers an immediate hard delete across users, writingSessions, aiInteractions, and learningProfiles collections.',
    },
  ];

  return (
    <InfoPageShell
      badge="Privacy & Compliance"
      title="GDPR & Privacy Policy."
      titleDe="DSGVO & Datenschutzrichtlinie."
      subtitle="Mesophia is engineered from the ground up for European schools—combining strict pseudonymization, EU-Central hosting, and full Article 17 & 20 rights."
      subtitleDe="Mesophia wurde speziell für europäische Schulen entwickelt — mit Pseudonymisierung, EU-Hosting und vollständigen DSGVO-Rechten."
    >
      {() => (
        <>
          <StaggerContainer className="grid grid-cols-1 md:grid-cols-2 gap-6" staggerDelay={0.08}>
            {pillars.map((p) => (
              <StaggerItem key={p.title}>
                <div className="h-full rounded-3xl border border-[#DDD5C5] bg-[#F5F1E8]/60 p-6 space-y-3">
                  <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#0F3D2E] text-[#FBF9F5]">
                    {p.icon}
                  </div>
                  <h2 className="text-lg font-semibold text-[#0F3D2E]">{p.title}</h2>
                  <p className="text-sm leading-relaxed text-[#5C6660]">{p.desc}</p>
                </div>
              </StaggerItem>
            ))}
          </StaggerContainer>

          <FadeUp className="rounded-3xl border border-[#DDD5C5] bg-[#F5F1E8] p-6 sm:p-8 flex flex-wrap items-center justify-between gap-4">
            <div>
              <h3 className="text-base font-semibold text-[#0F3D2E]">
                Manage your own data in GDPR Settings
              </h3>
              <p className="text-xs text-[#5C6660] mt-0.5">
                Export or permanently erase your account anytime after signing in.
              </p>
            </div>
            <Link
              href="/login"
              className="inline-flex items-center gap-2 rounded-xl bg-[#0F3D2E] px-5 py-2.5 text-sm font-medium text-[#FBF9F5] hover:bg-[#0A2A1F] transition-colors"
            >
              Go to Account Settings <ArrowRight className="h-4 w-4" />
            </Link>
          </FadeUp>
        </>
      )}
    </InfoPageShell>
  );
}
