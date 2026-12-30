'use client';

import React from 'react';
import { motion } from 'framer-motion';
import {
  PenTool,
  Sparkles,
  Tablet,
  ShieldCheck,
  CheckCircle2,
  ScanText,
  Users,
  Lock,
  Laptop,
  Server,
} from 'lucide-react';
import {
  FadeUp,
  SlideIn,
  ScaleIn,
  StaggerContainer,
  StaggerItem,
  FloatingBadge,
} from '@/components/motion/ScrollReveal';

export function FeatureSections({ lang }: { lang: 'en' | 'de' }) {
  return (
    <section
      id="features"
      className="py-12 sm:py-16 lg:py-24 bg-[#FBF9F5] border-t border-[#DDD5C5]/70 scroll-mt-16"
    >
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 space-y-16 sm:space-y-24">
        <FadeUp className="mx-auto max-w-2xl text-center">
          <p className="text-xs font-semibold uppercase tracking-widest text-[#C89D3C]">
            {lang === 'de' ? 'Für echtes Lernen entwickelt' : 'Built for real learning'}
          </p>
          <h2 className="mt-2 text-2xl sm:text-4xl font-semibold tracking-tight text-[#0F3D2E]">
            {lang === 'de'
              ? 'Handschrift trifft kritisches Denken'
              : 'Every tool students need to think clearly'}
          </h2>
        </FadeUp>

        {/* Feature 1: Handwriting Recognition */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-10 lg:gap-16 items-center">
          <SlideIn direction="left" className="space-y-4">
            <div className="inline-flex h-11 w-11 items-center justify-center rounded-2xl bg-[#0F3D2E] text-[#FBF9F5]">
              <PenTool className="h-5 w-5" />
            </div>
            <h3 className="text-2xl sm:text-3xl font-semibold tracking-tight text-[#0F3D2E]">
              Write naturally, just like on paper
            </h3>
            <p className="text-sm sm:text-base leading-relaxed text-[#5C6660]">
              Smooth Apple Pencil and Wacom stylus strokes powered by pressure-sensitive ink rendering and MyScript iink handwriting recognition. Switch seamlessly between pen, eraser, and keyboard typing — or convert handwritten drafts to crisp text in one tap.
            </p>
            <StaggerContainer className="space-y-2 text-sm text-[#1C2420] pt-1" staggerDelay={0.1}>
              <StaggerItem className="flex items-center gap-2">
                <CheckCircle2 className="h-4 w-4 text-[#0F3D2E] shrink-0" />
                Smooth pen, eraser &amp; undo/redo toolbar
              </StaggerItem>
              <StaggerItem className="flex items-center gap-2">
                <ScanText className="h-4 w-4 text-[#0F3D2E] shrink-0" />
                Instant OCR conversion (English &amp; German)
              </StaggerItem>
            </StaggerContainer>
          </SlideIn>

          <ScaleIn className="relative">
            <motion.div
              whileHover={{ y: -4 }}
              transition={{ duration: 0.25 }}
              className="rounded-3xl border border-[#DDD5C5] bg-[#F5F1E8] p-6 sm:p-8 shadow-sm hover:border-[#C89D3C]/60 hover:shadow-md transition-colors"
            >
              <div className="rounded-2xl bg-[#FBF9F5] border border-[#DDD5C5] p-6 space-y-4">
                <div className="flex items-center justify-between text-xs text-[#5C6660]">
                  <span className="inline-flex items-center gap-2">
                    <span className="h-2 w-2 rounded-full bg-[#0F3D2E]" /> MyScript iink · Handwriting Preview
                  </span>
                  <FloatingBadge duration={5}>
                    <span className="rounded-full border border-[#C89D3C]/40 bg-[#C89D3C]/15 px-2.5 py-0.5 text-[10px] font-semibold text-[#0F3D2E]">
                      MyScript iink
                    </span>
                  </FloatingBadge>
                </div>
                <p className="font-serif italic text-xl sm:text-2xl text-[#0F3D2E] leading-relaxed border-b border-dashed border-[#DDD5C5] pb-4">
                  &ldquo;Critical thinking grows when we revise our own ideas...&rdquo;
                </p>
                <div className="rounded-xl bg-[#F5F1E8] p-3.5 text-xs text-[#1C2420] flex items-center justify-between gap-2">
                  <span>Converted: &ldquo;Critical thinking grows when we revise...&rdquo;</span>
                  <span className="rounded-md bg-[#0F3D2E] px-2 py-1 text-[10px] font-medium text-[#FBF9F5] shrink-0">
                    OCR
                  </span>
                </div>
              </div>
            </motion.div>
          </ScaleIn>
        </div>

        {/* Feature 2: AI Critical Thinking Feedback */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-10 lg:gap-16 items-center">
          <ScaleIn className="order-2 lg:order-1 relative">
            <motion.div
              whileHover={{ y: -4 }}
              transition={{ duration: 0.25 }}
              className="rounded-3xl border border-[#C89D3C]/40 bg-[#F5F1E8] p-6 sm:p-8 shadow-sm hover:border-[#C89D3C] hover:shadow-md transition-colors"
            >
              <div className="rounded-2xl bg-[#FBF9F5] border border-[#DDD5C5] p-6 space-y-3">
                <div className="flex items-center justify-between">
                  <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#0F3D2E]">
                    <Sparkles className="h-4 w-4 text-[#C89D3C]" /> Socratic Hint
                  </span>
                  <FloatingBadge duration={5.5}>
                    <span className="rounded-full bg-[#C89D3C]/20 border border-[#C89D3C]/40 px-2.5 py-0.5 text-[10px] font-semibold text-[#0F3D2E]">
                      AI Hint · No Auto-Answers
                    </span>
                  </FloatingBadge>
                </div>
                <p className="text-sm text-[#1C2420] leading-relaxed">
                  &ldquo;Your thesis is clear. What evidence from class could make your second paragraph harder to disagree with?&rdquo;
                </p>
                <div className="rounded-xl bg-[#F5F1E8] border border-[#DDD5C5] px-3.5 py-2.5 text-xs text-[#5C6660]">
                  Focus: Argument Structure · Saved to Writing Process Replay
                </div>
              </div>
            </motion.div>
          </ScaleIn>

          <SlideIn direction="right" className="order-1 lg:order-2 space-y-4">
            <div className="inline-flex h-11 w-11 items-center justify-center rounded-2xl bg-[#C89D3C] text-white">
              <Sparkles className="h-5 w-5" />
            </div>
            <h3 className="text-2xl sm:text-3xl font-semibold tracking-tight text-[#0F3D2E]">
              AI feedback that builds critical thinking
            </h3>
            <p className="text-sm sm:text-base leading-relaxed text-[#5C6660]">
              Instead of writing essays for students, Mesophia&apos;s Socratic AI coach asks 1–2 targeted guiding questions and gives structural nudges exactly when a student gets stuck — keeping genuine authorship intact.
            </p>
            <StaggerContainer className="space-y-2 text-sm text-[#1C2420] pt-1" staggerDelay={0.1}>
              <StaggerItem className="flex items-center gap-2">
                <CheckCircle2 className="h-4 w-4 text-[#C89D3C] shrink-0" />
                Strict guardrails prevent essay generation
              </StaggerItem>
              <StaggerItem className="flex items-center gap-2">
                <ShieldCheck className="h-4 w-4 text-[#C89D3C] shrink-0" />
                Automatic PII scrubber before every AI call
              </StaggerItem>
            </StaggerContainer>
          </SlideIn>
        </div>

        {/* Feature 3: Any Device & Classroom */}
        <div id="teachers" className="grid grid-cols-1 lg:grid-cols-2 gap-10 lg:gap-16 items-center scroll-mt-24">
          <SlideIn direction="left" className="space-y-4">
            <div className="inline-flex h-11 w-11 items-center justify-center rounded-2xl bg-[#0F3D2E] text-[#FBF9F5]">
              <Users className="h-5 w-5" />
            </div>
            <h3 className="text-2xl sm:text-3xl font-semibold tracking-tight text-[#0F3D2E]">
              Seamless for any device &amp; classroom
            </h3>
            <p className="text-sm sm:text-base leading-relaxed text-[#5C6660]">
              Students start handwriting on an iPad or Wacom tablet and continue on a laptop anytime. Teachers generate simple class codes like{' '}
              <code className="rounded bg-[#ECE6D9] px-1.5 py-0.5 text-xs font-mono text-[#0F3D2E]">
                BIO-10A
              </code>{' '}
              and anonymous pseudonym IDs — zero student emails required.
            </p>
            <StaggerContainer className="flex flex-wrap gap-3 pt-2" staggerDelay={0.1}>
              <StaggerItem>
                <span className="inline-flex items-center gap-1.5 rounded-full border border-[#DDD5C5] bg-[#F5F1E8] px-3 py-1.5 text-xs font-medium text-[#1C2420]">
                  <Tablet className="h-3.5 w-3.5 text-[#0F3D2E]" /> iPad &amp; Stylus Ready
                </span>
              </StaggerItem>
              <StaggerItem>
                <span className="inline-flex items-center gap-1.5 rounded-full border border-[#DDD5C5] bg-[#F5F1E8] px-3 py-1.5 text-xs font-medium text-[#1C2420]">
                  <Laptop className="h-3.5 w-3.5 text-[#0F3D2E]" /> Writing Process Replay
                </span>
              </StaggerItem>
            </StaggerContainer>
          </SlideIn>

          <ScaleIn>
            <motion.div
              whileHover={{ y: -4 }}
              transition={{ duration: 0.25 }}
              className="rounded-3xl border border-[#DDD5C5] bg-[#F5F1E8] p-6 sm:p-8 shadow-sm hover:border-[#C89D3C]/60 hover:shadow-md transition-colors"
            >
              <div className="rounded-2xl bg-[#FBF9F5] border border-[#DDD5C5] p-6 space-y-4">
                <div className="flex items-center justify-between">
                  <p className="text-sm font-semibold text-[#0F3D2E]">Biology &amp; Ethics · Grade 10A</p>
                  <FloatingBadge duration={4.8}>
                    <span className="rounded-lg bg-[#0F3D2E]/10 border border-[#0F3D2E]/20 px-2.5 py-1 font-mono text-xs font-semibold text-[#0F3D2E]">
                      BIO-10A
                    </span>
                  </FloatingBadge>
                </div>
                <div className="flex flex-wrap gap-2">
                  {['Student_01', 'Student_02', 'Student_03', 'Student_04', 'Student_05'].map((id) => (
                    <span
                      key={id}
                      className="rounded-full border border-[#DDD5C5] bg-[#F5F1E8] px-3 py-1 text-xs font-medium text-[#1C2420]"
                    >
                      {id}
                    </span>
                  ))}
                </div>
                <p className="text-xs text-[#5C6660] pt-1">
                  100% pseudonymized roster — teachers can export or erase any student in one click.
                </p>
              </div>
            </motion.div>
          </ScaleIn>
        </div>

        {/* Feature 4: EU GDPR Security */}
        <div id="privacy" className="grid grid-cols-1 lg:grid-cols-2 gap-10 lg:gap-16 items-center scroll-mt-24">
          <ScaleIn className="order-2 lg:order-1">
            <motion.div
              whileHover={{ y: -4 }}
              transition={{ duration: 0.25 }}
              className="rounded-3xl border border-[#0F3D2E] bg-[#0F3D2E] p-6 sm:p-8 text-[#FBF9F5] shadow-md hover:shadow-xl transition-shadow"
            >
              <div className="space-y-4">
                <div className="flex items-center justify-between gap-2">
                  <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-[#C89D3C]">
                    <Server className="h-4 w-4" /> EU-Central · Frankfurt
                  </div>
                  <FloatingBadge duration={5.2}>
                    <span className="rounded-full bg-[#C89D3C]/20 border border-[#C89D3C]/45 px-2.5 py-0.5 text-[10px] font-semibold text-[#FBF9F5]">
                      GDPR Ready
                    </span>
                  </FloatingBadge>
                </div>
                <h4 className="text-xl font-semibold">Privacy built into every database collection.</h4>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-1">
                  <div className="rounded-xl bg-white/10 p-3.5 text-xs">
                    <p className="font-semibold">Article 17</p>
                    <p className="text-white/75 mt-0.5">Permanent Right to Erasure</p>
                  </div>
                  <div className="rounded-xl bg-white/10 p-3.5 text-xs">
                    <p className="font-semibold">Article 20</p>
                    <p className="text-white/75 mt-0.5">One-click JSON data export</p>
                  </div>
                </div>
              </div>
            </motion.div>
          </ScaleIn>

          <SlideIn direction="right" className="order-1 lg:order-2 space-y-4">
            <div className="inline-flex h-11 w-11 items-center justify-center rounded-2xl bg-[#0F3D2E] text-[#FBF9F5]">
              <Lock className="h-5 w-5" />
            </div>
            <h3 className="text-2xl sm:text-3xl font-semibold tracking-tight text-[#0F3D2E]">
              Enterprise-grade EU security &amp; GDPR compliance
            </h3>
            <p className="text-sm sm:text-base leading-relaxed text-[#5C6660]">
              Engineered specifically for European schools. All infrastructure targets EU-Central (Frankfurt), zero student email addresses are collected, and every account supports instant data export and permanent hard deletion.
            </p>
          </SlideIn>
        </div>
      </div>
    </section>
  );
}
