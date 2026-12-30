'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { toast } from 'sonner';
import { Sparkles, Users, ShieldCheck, ArrowRight, Loader2, CheckCircle2 } from 'lucide-react';
import { api } from '@/lib/api';
import { InfoPageShell } from '@/components/landing/info-page-shell';
import { FadeUp, StaggerContainer, StaggerItem } from '@/components/motion/ScrollReveal';

export default function DemoClassroomPage() {
  const [loading, setLoading] = useState(false);
  const [seeded, setSeeded] = useState(false);

  const handleSeed = async () => {
    setLoading(true);
    try {
      await api.post('/seed/demo');
      setSeeded(true);
      toast.success('Demo classroom BIO-10A is ready in MongoDB!');
    } catch {
      toast.error('Could not connect to API server. Make sure backend is running.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <InfoPageShell
      badge="Interactive Demo"
      title="Load Demo Classroom (BIO-10A)."
      titleDe="Demo-Klasse (BIO-10A) direkt testen."
      subtitle="Explore Mesophia from both the Teacher and Student perspectives with pre-populated assignments, handwriting sessions, and Writing Process Replay."
      subtitleDe="Teste Mesophia aus Lehrkraft- und Schüler:innen-Perspektive mit vorbereiteten Aufgaben."
    >
      {() => (
        <>
          <FadeUp className="rounded-3xl border border-[#C89D3C]/45 bg-[#F5F1E8] p-6 sm:p-8 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div className="space-y-1">
              <h2 className="text-lg font-semibold text-[#0F3D2E]">
                1. Seed Demo Data into MongoDB
              </h2>
              <p className="text-xs sm:text-sm text-[#5C6660]">
                Creates classroom <code className="font-mono font-semibold text-[#0F3D2E]">BIO-10A</code>, 4 pseudonymized students, 2 bilingual assignments, and a sample Writing Process Replay.
              </p>
            </div>
            <button
              type="button"
              onClick={handleSeed}
              disabled={loading}
              className="inline-flex items-center justify-center gap-2 rounded-xl bg-[#0F3D2E] px-5 py-3 text-sm font-medium text-[#FBF9F5] hover:bg-[#0A2A1F] transition-colors shrink-0 disabled:opacity-60"
            >
              {loading ? (
                <Loader2 className="h-4 w-4 animate-spin" />
              ) : seeded ? (
                <CheckCircle2 className="h-4 w-4 text-[#C89D3C]" />
              ) : (
                <Sparkles className="h-4 w-4 text-[#C89D3C]" />
              )}
              {loading ? 'Loading Demo...' : seeded ? 'Demo Ready!' : 'Load Demo Classroom'}
            </button>
          </FadeUp>

          <StaggerContainer className="grid grid-cols-1 md:grid-cols-2 gap-6" staggerDelay={0.1}>
            <StaggerItem>
              <div className="h-full rounded-3xl border border-[#DDD5C5] bg-[#F5F1E8]/60 p-6 space-y-4">
                <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#0F3D2E] text-[#FBF9F5]">
                  <Users className="h-5 w-5" />
                </div>
                <h3 className="text-lg font-semibold text-[#0F3D2E]">Teacher Demo Account</h3>
                <div className="rounded-xl bg-[#FBF9F5] border border-[#DDD5C5] p-4 text-xs space-y-1.5 font-mono">
                  <p><span className="text-[#5C6660]">Email:</span> teacher@mesophia.eu</p>
                  <p><span className="text-[#5C6660]">Password:</span> Mesophia123!</p>
                </div>
                <Link
                  href="/login"
                  className="inline-flex items-center gap-2 text-sm font-medium text-[#0F3D2E] hover:underline"
                >
                  Open Teacher Login <ArrowRight className="h-4 w-4" />
                </Link>
              </div>
            </StaggerItem>

            <StaggerItem>
              <div className="h-full rounded-3xl border border-[#DDD5C5] bg-[#F5F1E8]/60 p-6 space-y-4">
                <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#C89D3C] text-white">
                  <ShieldCheck className="h-5 w-5" />
                </div>
                <h3 className="text-lg font-semibold text-[#0F3D2E]">Student Demo Access (No Email)</h3>
                <div className="rounded-xl bg-[#FBF9F5] border border-[#DDD5C5] p-4 text-xs space-y-1.5 font-mono">
                  <p><span className="text-[#5C6660]">Class Code:</span> BIO-10A</p>
                  <p><span className="text-[#5C6660]">Pseudonym ID:</span> Student_04</p>
                </div>
                <Link
                  href="/student-join"
                  className="inline-flex items-center gap-2 text-sm font-medium text-[#0F3D2E] hover:underline"
                >
                  Open Student Join <ArrowRight className="h-4 w-4" />
                </Link>
              </div>
            </StaggerItem>
          </StaggerContainer>
        </>
      )}
    </InfoPageShell>
  );
}
