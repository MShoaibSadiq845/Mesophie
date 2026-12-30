'use client';

import React from 'react';
import Link from 'next/link';
import { UserCheck, KeyRound, ShieldAlert, ArrowRight } from 'lucide-react';
import { InfoPageShell } from '@/components/landing/info-page-shell';
import { StaggerContainer, StaggerItem, FadeUp } from '@/components/motion/ScrollReveal';

export default function ZeroEmailPrivacyPage() {
  const items = [
    {
      icon: <KeyRound className="h-5 w-5" />,
      title: 'Class Code + Pseudonym ID Login',
      desc: 'Instead of asking minors for personal email addresses or passwords, teachers generate a class code (like BIO-10A) and anonymous IDs (like Student_04).',
    },
    {
      icon: <UserCheck className="h-5 w-5" />,
      title: 'No Real Names in the Database',
      desc: 'Student records in MongoDB store only the pseudonymId, classroom reference, and writing work—keeping real identities safely offline with the teacher.',
    },
    {
      icon: <ShieldAlert className="h-5 w-5" />,
      title: 'Automatic PII Scrubbing',
      desc: 'Even if a student accidentally writes their name, email, or phone number inside an essay draft, our PII Scrubber redacts it before any AI request.',
    },
  ];

  return (
    <InfoPageShell
      badge="Privacy by Design"
      title="Zero Student Emails Stored."
      titleDe="Keine Speicherung von Schüler-E-Mails."
      subtitle="Protecting minors starts by never collecting personal contact data in the first place."
      subtitleDe="Schutz für Lernende beginnt damit, dass erst gar keine persönlichen E-Mail-Adressen erhoben werden."
    >
      {() => (
        <>
          <StaggerContainer className="grid grid-cols-1 md:grid-cols-3 gap-6" staggerDelay={0.1}>
            {items.map((item) => (
              <StaggerItem key={item.title}>
                <div className="h-full rounded-3xl border border-[#DDD5C5] bg-[#F5F1E8]/60 p-6 space-y-3">
                  <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#0F3D2E] text-[#FBF9F5]">
                    {item.icon}
                  </div>
                  <h2 className="text-lg font-semibold text-[#0F3D2E]">{item.title}</h2>
                  <p className="text-sm leading-relaxed text-[#5C6660]">{item.desc}</p>
                </div>
              </StaggerItem>
            ))}
          </StaggerContainer>

          <FadeUp>
            <Link
              href="/student-join"
              className="inline-flex items-center gap-2 rounded-xl bg-[#0F3D2E] px-5 py-3 text-sm font-medium text-[#FBF9F5] hover:bg-[#0A2A1F] transition-colors"
            >
              Try Student Pseudonym Login <ArrowRight className="h-4 w-4" />
            </Link>
          </FadeUp>
        </>
      )}
    </InfoPageShell>
  );
}
