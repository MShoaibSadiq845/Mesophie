'use client';

import React from 'react';
import Link from 'next/link';
import { motion } from 'framer-motion';
import { Feather, ArrowRight, Mail, ShieldCheck, Server } from 'lucide-react';
import { ScaleIn, StaggerContainer, StaggerItem, FadeUp } from '@/components/motion/ScrollReveal';

export function CtaAndFooter({ lang }: { lang: 'en' | 'de' }) {
  return (
    <>
      {/* Final Call-to-Action Banner */}
      <section className="py-12 sm:py-16 lg:py-20 bg-[#F5F1E8]">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <ScaleIn initialScale={0.96}>
            <div className="rounded-3xl bg-[#0F3D2E] px-6 py-12 sm:px-12 sm:py-16 text-center text-[#FBF9F5] shadow-xl shadow-[#0F3D2E]/15 relative overflow-hidden">
              <div className="mx-auto max-w-2xl relative z-10">
                <div className="mx-auto mb-5 h-0.5 w-16 rounded-full bg-[#C89D3C]" />
                <h2 className="text-2xl sm:text-4xl font-semibold tracking-tight">
                  {lang === 'de'
                    ? 'Bereit, Mesophia in Ihr Klassenzimmer zu bringen?'
                    : 'Ready to bring Mesophia to your classroom?'}
                </h2>
                <p className="mt-3 text-sm sm:text-base text-[#FBF9F5]/80">
                  {lang === 'de'
                    ? 'Starten Sie kostenlos in wenigen Sekunden — ohne Schüler-E-Mails, DSGVO-konform in der EU.'
                    : 'Launch a pseudonymized classroom in seconds with EU-Central privacy and Socratic AI support.'}
                </p>
                <div className="mt-8 flex flex-col sm:flex-row items-center justify-center gap-3">
                  <motion.div whileHover={{ y: -2 }} whileTap={{ scale: 0.98 }} className="w-full sm:w-auto">
                    <Link
                      href="/login"
                      className="w-full sm:w-auto inline-flex items-center justify-center gap-2 rounded-xl bg-[#FBF9F5] px-6 py-3 text-sm font-semibold text-[#0F3D2E] hover:bg-[#ECE6D9] transition-colors shadow-sm"
                    >
                      {lang === 'de' ? 'Lehrkräfte-Login' : 'Teacher Login'}
                      <ArrowRight className="h-4 w-4" />
                    </Link>
                  </motion.div>
                  <motion.div whileHover={{ y: -2 }} whileTap={{ scale: 0.98 }} className="w-full sm:w-auto">
                    <Link
                      href="/student-join"
                      className="w-full sm:w-auto inline-flex items-center justify-center gap-2 rounded-xl border border-[#FBF9F5]/30 bg-[#FBF9F5]/10 px-6 py-3 text-sm font-medium text-[#FBF9F5] hover:bg-[#FBF9F5]/20 transition-colors"
                    >
                      {lang === 'de' ? 'Schüler-Zugang' : 'Student Access'}
                    </Link>
                  </motion.div>
                </div>
              </div>
            </div>
          </ScaleIn>
        </div>
      </section>

      {/* Complete 4-Column Responsive Footer */}
      <footer className="border-t border-[#DDD5C5] bg-[#ECE6D9]/75 text-[#1C2420]">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-12 sm:py-16">
          <StaggerContainer
            staggerDelay={0.08}
            className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-8 lg:gap-10"
          >
            {/* Column 1 — Brand Info */}
            <StaggerItem className="space-y-3">
              <Link href="/" className="inline-flex items-center gap-2.5">
                <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-[#0F3D2E] text-[#FBF9F5]">
                  <Feather className="h-4.5 w-4.5" strokeWidth={1.75} />
                </div>
                <span className="text-lg font-semibold tracking-tight text-[#0F3D2E]">
                  Mesophia
                </span>
              </Link>
              <p className="text-xs italic text-[#5C6660] leading-relaxed">
                &ldquo;KI-gestützte Schreibförderung — Writing is the Beginning of Becoming.&rdquo;
              </p>
              <p className="text-xs text-[#5C6660] leading-relaxed">
                EU-Central (Frankfurt) hosted, GDPR-first handwriting &amp; writing studio for schools.
              </p>
            </StaggerItem>

            {/* Column 2 — Product */}
            <StaggerItem>
              <h3 className="text-xs font-semibold uppercase tracking-wider text-[#0F3D2E] mb-3">
                Product
              </h3>
              <ul className="space-y-2 text-sm text-[#5C6660]">
                <li><Link href="/features" className="hover:text-[#0F3D2E] transition-colors">Features</Link></li>
                <li><Link href="/how-it-works" className="hover:text-[#0F3D2E] transition-colors">How it Works</Link></li>
                <li><Link href="/for-teachers" className="hover:text-[#0F3D2E] transition-colors">For Teachers</Link></li>
                <li><Link href="/handwriting-canvas" className="hover:text-[#0F3D2E] transition-colors">Handwriting Canvas</Link></li>
              </ul>
            </StaggerItem>

            {/* Column 3 — Access */}
            <StaggerItem>
              <h3 className="text-xs font-semibold uppercase tracking-wider text-[#0F3D2E] mb-3">
                Access
              </h3>
              <ul className="space-y-2 text-sm text-[#5C6660]">
                <li><Link href="/login" className="hover:text-[#0F3D2E] transition-colors">Teacher Login</Link></li>
                <li><Link href="/student-join" className="hover:text-[#0F3D2E] transition-colors">Student Class Code</Link></li>
                <li><Link href="/demo" className="hover:text-[#0F3D2E] transition-colors">Load Demo Classroom</Link></li>
                <li><Link href="/login" className="hover:text-[#0F3D2E] transition-colors">Admin Console</Link></li>
              </ul>
            </StaggerItem>

            {/* Column 4 — Privacy & Compliance */}
            <StaggerItem>
              <h3 className="text-xs font-semibold uppercase tracking-wider text-[#0F3D2E] mb-3">
                Privacy &amp; Compliance
              </h3>
              <ul className="space-y-2.5 text-sm text-[#5C6660]">
                <li>
                  <Link href="/privacy" className="inline-flex items-center gap-1.5 hover:text-[#0F3D2E] transition-colors">
                    <ShieldCheck className="h-3.5 w-3.5 text-[#0F3D2E]" /> GDPR &amp; Privacy Policy
                  </Link>
                </li>
                <li>

                </li>
                <li>
                  <Link href="/eu-hosting" className="inline-flex items-center gap-1.5 hover:text-[#0F3D2E] transition-colors">
                    <Server className="h-3.5 w-3.5 text-[#0F3D2E]" /> EU Data Hosting (Frankfurt)
                  </Link>
                </li>
                <li>
                  <a
                    href="mailto:support@mesophia.eu"
                    className="inline-flex items-center gap-1.5 hover:text-[#0F3D2E] transition-colors"
                  >
                    <Mail className="h-3.5 w-3.5 text-[#0F3D2E]" /> support@mesophia.eu
                  </a>
                </li>
              </ul>
            </StaggerItem>
          </StaggerContainer>

          {/* Bottom Legal Bar */}
          <FadeUp
            yOffset={10}
            className="mt-10 pt-6 border-t border-[#DDD5C5] flex flex-col sm:flex-row justify-between items-center gap-3 text-center sm:text-left text-xs text-[#5C6660]"
          >
            <p>© 2026 Mesophia. All rights reserved.</p>
            <p>
              Hosted for EU-Central (Frankfurt) · Zero student emails stored · GDPR Article 17 &amp; 20 ready
            </p>
          </FadeUp>
        </div>
      </footer>
    </>
  );
}
