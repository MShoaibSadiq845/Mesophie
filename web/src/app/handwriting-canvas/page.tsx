'use client';

import React from 'react';
import Link from 'next/link';
import { PenTool, Eraser, Undo2, ScanText, Sparkles, Keyboard, ArrowRight } from 'lucide-react';
import { InfoPageShell } from '@/components/landing/info-page-shell';
import { StaggerContainer, StaggerItem, FadeUp } from '@/components/motion/ScrollReveal';

export default function HandwritingCanvasPage() {
  const tools = [
    {
      icon: <PenTool className="h-5 w-5" />,
      title: 'Pressure-Sensitive Digital Ink',
      desc: 'Built with Pointer Events and perfect-freehand for smooth, natural Apple Pencil, Wacom, and touch strokes on ruled parchment paper.',
    },
    {
      icon: <Keyboard className="h-5 w-5" />,
      title: 'Seamless Pen & Keyboard Switching',
      desc: 'Switch between handwriting on an iPad and typing on a laptop anytime without losing progress—both modes share the same session.',
    },
    {
      icon: <ScanText className="h-5 w-5" />,
      title: 'MyScript iink Handwriting-to-Text',
      desc: 'Tap "Convert to Text" to send ink strokes to MyScript iink OCR (English & German) and preview the recognized text right below the canvas.',
    },
    {
      icon: <Sparkles className="h-5 w-5" />,
      title: 'Live Pause Tracking & Socratic Hints',
      desc: 'Every stroke, erasure, and pause is logged for the teacher’s Writing Process Replay, while students can request Socratic hints anytime.',
    },
  ];

  return (
    <InfoPageShell
      badge="Writing Studio"
      title="The iPad-optimized Handwriting Canvas."
      titleDe="Das iPad-optimierte Handschrift-Studio."
      subtitle="Write naturally with Apple Pencil or stylus, convert handwriting with MyScript iink, and receive Socratic AI guidance side-by-side."
      subtitleDe="Schreibe natürlich mit Apple Pencil oder Stift und wandle Handschrift mit MyScript iink in Text um."
    >
      {() => (
        <>
          <FadeUp className="rounded-3xl border border-[#DDD5C5] bg-[#143627] p-3 sm:p-5 shadow-xl">
            <div className="rounded-2xl bg-[#FBF9F5] p-5 sm:p-8 space-y-5">
              <div className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-[#DDD5C5] bg-[#F5F1E8] p-2.5">
                <div className="flex flex-wrap items-center gap-1.5">
                  <span className="inline-flex items-center gap-1.5 rounded-lg bg-[#0F3D2E] px-3 py-1.5 text-xs font-medium text-[#FBF9F5]">
                    <PenTool className="h-3.5 w-3.5" /> Pen
                  </span>
                  <span className="inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs text-[#5C6660]">
                    <Eraser className="h-3.5 w-3.5" /> Eraser
                  </span>
                  <span className="inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs text-[#5C6660]">
                    <Undo2 className="h-3.5 w-3.5" /> Undo
                  </span>
                  <span className="inline-flex items-center gap-1.5 rounded-lg border border-[#DDD5C5] bg-[#FBF9F5] px-3 py-1.5 text-xs text-[#1C2420]">
                    <ScanText className="h-3.5 w-3.5" /> Convert to Text
                  </span>
                </div>
                <span className="inline-flex items-center gap-1.5 rounded-lg bg-[#C89D3C]/20 px-3 py-1.5 text-xs font-semibold text-[#0F3D2E]">
                  <Sparkles className="h-3.5 w-3.5 text-[#C89D3C]" /> Need a Hint?
                </span>
              </div>

              <div
                className="rounded-2xl border border-[#DDD5C5] p-6 min-h-[180px]"
                style={{
                  backgroundImage: 'linear-gradient(to bottom, transparent 35px, #E8E1D3 36px)',
                  backgroundSize: '100% 36px',
                }}
              >
                <p className="font-serif italic text-xl sm:text-2xl text-[#0F3D2E] leading-9">
                  Handwriting slows the mind down just enough to think critically.
                </p>
                <p className="font-serif italic text-lg sm:text-xl text-[#5C6660] leading-9 mt-2">
                  Every stroke autosaves automatically every 4 seconds to MongoDB.
                </p>
              </div>
            </div>
          </FadeUp>

          <StaggerContainer className="grid grid-cols-1 md:grid-cols-2 gap-6" staggerDelay={0.08}>
            {tools.map((t) => (
              <StaggerItem key={t.title}>
                <div className="h-full rounded-3xl border border-[#DDD5C5] bg-[#F5F1E8]/60 p-6 space-y-3">
                  <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#0F3D2E] text-[#FBF9F5]">
                    {t.icon}
                  </div>
                  <h2 className="text-lg font-semibold text-[#0F3D2E]">{t.title}</h2>
                  <p className="text-sm leading-relaxed text-[#5C6660]">{t.desc}</p>
                </div>
              </StaggerItem>
            ))}
          </StaggerContainer>

          <FadeUp>
            <Link
              href="/demo"
              className="inline-flex items-center gap-2 rounded-xl bg-[#0F3D2E] px-5 py-3 text-sm font-medium text-[#FBF9F5] hover:bg-[#0A2A1F] transition-colors"
            >
              Try the Canvas in Demo Mode <ArrowRight className="h-4 w-4" />
            </Link>
          </FadeUp>
        </>
      )}
    </InfoPageShell>
  );
}
