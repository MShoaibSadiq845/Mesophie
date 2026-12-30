'use client';

import React, { useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { Maximize2, X, Sparkles, PenTool } from 'lucide-react';
import {
  FadeUp,
  ScaleIn,
  FloatingBadge,
} from '@/components/motion/ScrollReveal';

interface GalleryItem {
  src: string;
  title: string;
  titleDe: string;
  caption: string;
  captionDe: string;
  tag: string;
}

export function VisualShowcase({ lang }: { lang: 'en' | 'de' }) {
  const [selected, setSelected] = useState<GalleryItem | null>(null);

  const featured: GalleryItem = {
    src: '/images/showcase-tablets.jpg',
    title: 'Multi-Device Handwriting & Note Studio',
    titleDe: 'Multi-Device Handschrift- & Schreibstudio',
    caption:
      'Write, sketch diagrams, annotate assignments, and switch seamlessly between Apple Pencil and keyboard across iPad and desktop.',
    captionDe:
      'Schreibe, skizziere Diagramme und wechsle nahtlos zwischen Apple Pencil und Tastatur auf iPad und Desktop.',
    tag: 'iPad & Tablet Experience',
  };

  const cards: GalleryItem[] = [
    {
      src: '/images/handwriting-notepad.jpg',
      title: 'Your Handwriting AI Notepad',
      titleDe: 'Dein KI-Handschrift-Notizblock',
      caption: 'Powered by interactive ink so students write as naturally as they think.',
      captionDe: 'Interaktive Tinte — Schüler:innen schreiben so natürlich, wie sie denken.',
      tag: 'Interactive Ink',
    },
    {
      src: '/images/convert-handwriting.jpg',
      title: 'Convert Handwriting to Text',
      titleDe: 'Handschrift in Text umwandeln',
      caption: 'Turn handwritten drafts into clean digital text in English or German with one tap.',
      captionDe: 'Handschriftliche Entwürfe mit einem Tipp in digitalen Text umwandeln.',
      tag: 'MyScript OCR',
    },
    {
      src: '/images/pen-gestures.jpg',
      title: 'Edit with Natural Pen Gestures',
      titleDe: 'Mit natürlichen Stiftgesten bearbeiten',
      caption: 'Scratch out to erase or underline to emphasize without breaking writing flow.',
      captionDe: 'Durchstreichen zum Löschen oder Unterstreichen zum Hervorheben in Echtzeit.',
      tag: 'Smart Gestures',
    },
    {
      src: '/images/study-gen-ai.jpg',
      title: 'Study Like a Pro with Socratic AI',
      titleDe: 'Lernen mit sokratischer KI-Begleitung',
      caption: 'Guided critical thinking prompts designed specifically for students—never auto-answers.',
      captionDe: 'Gezielte Denkimpulse speziell für Schüler:innen — statt fertiger Antworten.',
      tag: 'Socratic AI',
    },
  ];

  return (
    <section className="py-12 sm:py-16 lg:py-24 bg-[#ECE6D9]/45 border-t border-[#DDD5C5]">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 space-y-10 sm:space-y-12">
        {/* Section Heading */}
        <FadeUp className="mx-auto max-w-2xl text-center">
          <p className="text-xs font-semibold uppercase tracking-widest text-[#C89D3C]">
            {lang === 'de' ? 'Einblicke ins Studio' : 'Studio in Action'}
          </p>
          <h2 className="mt-2 text-2xl sm:text-4xl font-semibold tracking-tight text-[#0F3D2E]">
            {lang === 'de'
              ? 'Natürliche Handschrift trifft intelligente Förderung'
              : 'Natural handwriting, powered by interactive ink & AI'}
          </h2>
          <p className="mt-3 text-sm sm:text-base text-[#5C6660]">
            {lang === 'de'
              ? 'Tippe auf ein Bild, um es auf jedem Gerät vergrößert anzusehen.'
              : 'Tap any preview to inspect how Mesophia works across iPad, stylus, and desktop.'}
          </p>
        </FadeUp>

        {/* Featured Wide Image */}
        <ScaleIn>
          <motion.div
            whileHover={{ y: -4 }}
            transition={{ duration: 0.25 }}
            onClick={() => setSelected(featured)}
            className="group cursor-pointer overflow-hidden rounded-3xl border border-[#DDD5C5] bg-[#FBF9F5] shadow-md hover:border-[#C89D3C]/70 hover:shadow-xl transition-all"
          >
            <div className="relative aspect-[16/9] sm:aspect-[21/9] w-full overflow-hidden bg-[#F5F1E8]">
              <img
                src={featured.src}
                alt={lang === 'de' ? featured.titleDe : featured.title}
                className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-[1.03]"
              />
              <FloatingBadge
                duration={5}
                className="absolute top-3 left-3 sm:top-5 sm:left-5"
              >
                <span className="inline-flex items-center gap-1.5 rounded-full border border-[#C89D3C]/50 bg-[#FBF9F5]/95 backdrop-blur-sm px-3 py-1 text-[11px] font-semibold text-[#0F3D2E] shadow-sm">
                  <PenTool className="h-3.5 w-3.5 text-[#C89D3C]" />
                  {featured.tag}
                </span>
              </FloatingBadge>
              <span className="absolute bottom-3 right-3 sm:bottom-5 sm:right-5 inline-flex items-center gap-1.5 rounded-xl bg-[#0F3D2E]/90 px-3 py-1.5 text-xs font-medium text-[#FBF9F5] opacity-90 group-hover:opacity-100 transition-opacity">
                <Maximize2 className="h-3.5 w-3.5" />
                <span className="hidden sm:inline">Preview</span>
              </span>
            </div>
            <div className="p-5 sm:p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-t border-[#DDD5C5]/70">
              <div>
                <h3 className="text-base sm:text-lg font-semibold text-[#0F3D2E]">
                  {lang === 'de' ? featured.titleDe : featured.title}
                </h3>
                <p className="text-xs sm:text-sm text-[#5C6660] mt-0.5">
                  {lang === 'de' ? featured.captionDe : featured.caption}
                </p>
              </div>
            </div>
          </motion.div>
        </ScaleIn>

        {/* 4-Row Alternating Zigzag Showcase */}
        <div className="space-y-16 lg:space-y-24 pt-4">
          {cards.map((item, idx) => {
            const textFirstOnDesktop = idx % 2 === 0;
            return (
              <FadeUp
                key={item.src}
                delay={0.05}
                className="grid grid-cols-1 md:grid-cols-2 items-center gap-8 lg:gap-14"
              >
                {/* Text Content */}
                <div
                  className={`flex flex-col justify-center order-2 ${
                    textFirstOnDesktop ? 'md:order-1' : 'md:order-2'
                  }`}
                >
                  <div>
                    <span className="inline-flex items-center gap-1.5 rounded-full border border-[#C89D3C]/45 bg-[#FBF9F5] px-3 py-1 text-xs font-semibold text-[#0F3D2E] shadow-sm">
                      <Sparkles className="h-3.5 w-3.5 text-[#C89D3C]" />
                      {item.tag}
                    </span>
                  </div>
                  <h3 className="mt-4 font-serif text-2xl sm:text-3xl font-semibold tracking-tight text-[#0F3D2E]">
                    {lang === 'de' ? item.titleDe : item.title}
                  </h3>
                  <p className="mt-3 text-sm sm:text-base text-[#5C6660] leading-relaxed max-w-xl">
                    {lang === 'de' ? item.captionDe : item.caption}
                  </p>
                </div>

                {/* Full Clean Visual (No Cropping) */}
                <motion.div
                  whileHover={{ y: -4 }}
                  transition={{ duration: 0.25 }}
                  onClick={() => setSelected(item)}
                  className={`group relative cursor-pointer overflow-hidden rounded-2xl border border-[#DDD5C5] bg-[#FBF9F5] shadow-sm hover:border-[#C89D3C]/70 hover:shadow-lg transition-all order-1 ${
                    textFirstOnDesktop ? 'md:order-2' : 'md:order-1'
                  }`}
                >
                  <div className="relative w-full bg-[#F5F1E8]">
                    <img
                      src={item.src}
                      alt={lang === 'de' ? item.titleDe : item.title}
                      className="w-full h-auto object-contain block transition-transform duration-500 group-hover:scale-[1.015]"
                    />
                  </div>
                  <span className="absolute bottom-3 right-3 inline-flex items-center gap-1.5 rounded-xl bg-[#0F3D2E]/90 px-3 py-1.5 text-xs font-medium text-[#FBF9F5] opacity-0 group-hover:opacity-100 transition-opacity shadow-sm">
                    <Maximize2 className="h-3.5 w-3.5" />
                    <span>Preview</span>
                  </span>
                </motion.div>
              </FadeUp>
            );
          })}
        </div>
      </div>

      {/* Responsive Lightbox Modal */}
      <AnimatePresence>
        {selected && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setSelected(null)}
            className="fixed inset-0 z-[80] flex items-center justify-center bg-[#0F3D2E]/60 backdrop-blur-sm p-4"
          >
            <motion.div
              initial={{ opacity: 0, scale: 0.94 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.94 }}
              transition={{ duration: 0.22 }}
              onClick={(e) => e.stopPropagation()}
              className="relative w-full max-w-4xl overflow-hidden rounded-3xl border border-[#DDD5C5] bg-[#FBF9F5] shadow-2xl"
            >
              <button
                type="button"
                onClick={() => setSelected(null)}
                aria-label="Close preview"
                className="absolute right-3 top-3 z-10 flex h-9 w-9 items-center justify-center rounded-full bg-[#FBF9F5]/90 text-[#1C2420] shadow-md hover:bg-[#ECE6D9]"
              >
                <X className="h-4 w-4" />
              </button>
              <img
                src={selected.src}
                alt={lang === 'de' ? selected.titleDe : selected.title}
                className="w-full h-auto max-h-[72vh] object-contain bg-[#F5F1E8]"
              />
              <div className="p-4 sm:p-5 border-t border-[#DDD5C5]">
                <h4 className="text-base font-semibold text-[#0F3D2E]">
                  {lang === 'de' ? selected.titleDe : selected.title}
                </h4>
                <p className="text-xs sm:text-sm text-[#5C6660] mt-1">
                  {lang === 'de' ? selected.captionDe : selected.caption}
                </p>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </section>
  );
}
