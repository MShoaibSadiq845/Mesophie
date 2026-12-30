'use client';

import React from 'react';
import Link from 'next/link';
import { Server, Lock, ShieldCheck, Globe, ArrowRight } from 'lucide-react';
import { InfoPageShell } from '@/components/landing/info-page-shell';
import { StaggerContainer, StaggerItem, FadeUp } from '@/components/motion/ScrollReveal';

export default function EuHostingPage() {
  const specs = [
    {
      icon: <Server className="h-5 w-5" />,
      title: 'EU-Central (Frankfurt, Germany)',
      desc: 'Infrastructure is configured for European data residency (AWS eu-central-1 / Azure Germany West Central / Hetzner), keeping school data inside the EU.',
    },
    {
      icon: <Lock className="h-5 w-5" />,
      title: 'Encryption in Transit & at Rest',
      desc: 'All traffic is secured over HTTPS/TLS 1.3 with HTTP-only JWT cookies, and MongoDB collections are protected with AES-256 encryption at rest.',
    },
    {
      icon: <Globe className="h-5 w-5" />,
      title: 'Zero-Data-Retention EU AI Endpoints',
      desc: 'Supports EU-region OpenAI-compatible endpoints (e.g., Azure OpenAI EU) so student essays are never used to train external AI models.',
    },
    {
      icon: <ShieldCheck className="h-5 w-5" />,
      title: 'Role-Based Access Control (RBAC)',
      desc: 'Strict NestJS @Roles guards isolate Student, Teacher, and Admin permissions so users can only access their own classrooms and drafts.',
    },
  ];

  return (
    <InfoPageShell
      badge="Infrastructure & Security"
      title="EU Data Hosting (Frankfurt)."
      titleDe="EU-Datenhosting (Frankfurt am Main)."
      subtitle="Built for European school compliance—strict regional hosting, encrypted storage, and zero AI model training on student work."
      subtitleDe="Entwickelt für europäische Schulen — regionales Hosting in Frankfurt, Verschlüsselung und kein KI-Training mit Schülerdaten."
    >
      {() => (
        <>
          <StaggerContainer className="grid grid-cols-1 md:grid-cols-2 gap-6" staggerDelay={0.08}>
            {specs.map((s) => (
              <StaggerItem key={s.title}>
                <div className="h-full rounded-3xl border border-[#DDD5C5] bg-[#F5F1E8]/60 p-6 space-y-3">
                  <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#0F3D2E] text-[#FBF9F5]">
                    {s.icon}
                  </div>
                  <h2 className="text-lg font-semibold text-[#0F3D2E]">{s.title}</h2>
                  <p className="text-sm leading-relaxed text-[#5C6660]">{s.desc}</p>
                </div>
              </StaggerItem>
            ))}
          </StaggerContainer>

          <FadeUp>
            <Link
              href="/privacy"
              className="inline-flex items-center gap-2 rounded-xl bg-[#0F3D2E] px-5 py-3 text-sm font-medium text-[#FBF9F5] hover:bg-[#0A2A1F] transition-colors"
            >
              Read Full GDPR &amp; Privacy Policy <ArrowRight className="h-4 w-4" />
            </Link>
          </FadeUp>
        </>
      )}
    </InfoPageShell>
  );
}
