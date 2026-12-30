'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { AnimatePresence, motion } from 'framer-motion';
import {
  Brain,
  PenTool,
  Clock,
  ShieldCheck,
  BarChart3,
  Server,
  ArrowRight,
  Plus,
  Minus,
  HelpCircle,
} from 'lucide-react';
import { FadeUp } from '@/components/motion/ScrollReveal';

export function AboutGrid({ lang }: { lang: 'en' | 'de' }) {
  const [openFaq, setOpenFaq] = useState<number | null>(0);

  const cards = [
    {
      icon: <Brain className="h-5 w-5" />,
      badge: lang === 'de' ? 'Pädagogik' : 'Pedagogy',
      title: lang === 'de' ? 'Kritisches Denken statt fertiger Texte' : 'Real Thinking Over Auto-Answers',
      desc:
        lang === 'de'
          ? 'Mesophia schreibt niemals Aufsätze für Schüler:innen. Die sokratische KI stellt 1–2 gezielte Leitfragen und gibt Strukturimpulse, damit eigene Argumente wachsen.'
          : 'Mesophia never writes essays for students. Our Socratic AI asks 1–2 guiding questions and offers structural hints so students develop their own voice and reasoning.',
      href: '/features',
    },
    {
      icon: <PenTool className="h-5 w-5" />,
      badge: lang === 'de' ? 'Handschrift & OCR' : 'Handwriting & OCR',
      title: lang === 'de' ? 'Schreiben wie auf Papier' : 'Natural Ink + Instant Text Conversion',
      desc:
        lang === 'de'
          ? 'Schreibe flüssig mit Apple Pencil oder Stift auf dem Tablet und wandle Notizen mit MyScript iink in sauberen Text um — oder wechsle jederzeit zur Tastatur.'
          : 'Write smoothly with Apple Pencil or stylus on an iPad/tablet, convert handwritten drafts via MyScript iink OCR, or switch seamlessly to keyboard typing anytime.',
      href: '/handwriting-canvas',
    },
    {
      icon: <Clock className="h-5 w-5" />,
      badge: lang === 'de' ? 'Prozess-Replay' : 'Process Replay',
      title: lang === 'de' ? 'Den ganzen Schreibweg verstehen' : 'See the Entire Writing Journey',
      desc:
        lang === 'de'
          ? 'Lehrkräfte sehen nicht nur das Endergebnis, sondern eine Zeitleiste aller Entwürfe, Denkpausen, Striche und genutzten KI-Hinweise.'
          : 'Teachers don’t just grade a final PDF—they replay the full writing timeline, including revisions, thinking pauses, ink strokes, and Socratic hints requested.',
      href: '/for-teachers',
    },
    {
      icon: <ShieldCheck className="h-5 w-5" />,
      badge: lang === 'de' ? 'Datenschutz' : 'Zero-Email Privacy',
      title: lang === 'de' ? 'Anonyme Schüler-Logins' : 'Pseudonymized Student Access',
      desc:
        lang === 'de'
          ? 'Schüler:innen melden sich nur mit Klassencode (z. B. BIO-10A) und Pseudonym-ID an. Es werden keine E-Mail-Adressen oder Klarnamen gespeichert.'
          : 'Students join using only a Class Code (like BIO-10A) and Pseudonym ID. Zero student email addresses or real names are ever collected or stored.',
      href: '/zero-email-privacy',
    },
    {
      icon: <BarChart3 className="h-5 w-5" />,
      badge: lang === 'de' ? 'Lernanalysen' : 'Learning Analytics',
      title: lang === 'de' ? 'Wiederkehrende Stärken & Fehler' : 'Actionable Error Pattern Insights',
      desc:
        lang === 'de'
          ? 'Nach der Abgabe erkennt Mesophia automatisch Muster in Argumentation, Struktur und Grammatik und erstellt übersichtliche Kompetenzprofile.'
          : 'After submission, Mesophia automatically detects recurring patterns in argumentation, structure, and grammar—giving teachers clear competency charts.',
      href: '/how-it-works',
    },
    {
      icon: <Server className="h-5 w-5" />,
      badge: lang === 'de' ? 'EU-Hosting' : 'EU-Central',
      title: lang === 'de' ? 'DSGVO-konform in Frankfurt' : 'Frankfurt Hosted & GDPR Ready',
      desc:
        lang === 'de'
          ? 'Gehostet für EU-Central (Frankfurt) mit automatischem PII-Filter vor KI-Anfragen sowie Datenexport (Art. 20) und Löschung (Art. 17) per Klick.'
          : 'Designed for EU-Central (Frankfurt) residency with an automatic PII Scrubber before AI calls, plus one-click GDPR Article 17 erasure and Article 20 export.',
      href: '/eu-hosting',
    },
  ];

  const faqs = [
    {
      q:
        lang === 'de'
          ? 'Wie melden sich Schüler:innen ohne E-Mail-Adresse an?'
          : 'How do students log in without an email address?',
      a:
        lang === 'de'
          ? 'Lehrkräfte erstellen eine Klasse (z. B. mit dem Code BIO-10A) und fügen Pseudonym-IDs wie Student_04 hinzu. Schüler:innen geben auf der Anmeldeseite einfach den Klassencode und ihre Pseudonym-ID ein — es werden weder E-Mails noch Klarnamen gespeichert.'
          : 'Teachers create a classroom (generating a Class Code such as BIO-10A) and add pseudonym IDs like Student_04. Students simply enter that Class Code and Pseudonym ID on the Student Access page—no email address or real name is ever required.',
    },
    {
      q:
        lang === 'de'
          ? 'Schreibt die KI ganze Aufsätze für die Schüler:innen?'
          : 'Does the AI write essays for students?',
      a:
        lang === 'de'
          ? 'Nein. Unsere sokratische KI unterliegt einer strengen Leitplanke: Sie generiert niemals fertige Sätze oder Aufsätze. Stattdessen analysiert sie den bisherigen Text und gibt 1–2 gezielte Leitfragen sowie einen kurzen Strukturhinweis.'
          : 'Never. Our Socratic AI follows a strict guardrail: it never writes complete sentences or essays for students. Instead, it reads their current draft and responds with 1–2 guiding questions and a brief structural hint to spark independent thinking.',
    },
    {
      q:
        lang === 'de'
          ? 'Funktioniert Mesophia mit Apple Pencil, Tablet und Tastatur?'
          : 'Does Mesophia work with Apple Pencil, tablets, and keyboards?',
      a:
        lang === 'de'
          ? 'Ja! Der Writing Canvas unterstützt flüssiges Schreiben per Apple Pencil oder Stylus, natürliche Stiftgesten und die direkte Umwandlung in digitalen Text per OCR — oder klassisches Tippen per Tastatur auf jedem Laptop.'
          : 'Yes. The Writing Canvas supports smooth Apple Pencil and stylus ink input, natural pen gestures, and one-tap handwriting-to-text conversion via OCR, while also letting students type directly with a keyboard on any laptop or desktop.',
    },
    {
      q:
        lang === 'de'
          ? 'Was sehen Lehrkräfte im Dashboard nach der Abgabe?'
          : 'What can teachers see in the dashboard?',
      a:
        lang === 'de'
          ? 'Lehrkräfte sehen nicht nur den finalen Text, sondern auch das vollständige Schreibprozess-Replay (Entwürfe, Pausen, Überarbeitungen), alle angeforderten KI-Hinweise sowie wiederkehrende Fehlermuster in Grammatik, Struktur und Argumentation.'
          : 'Teachers see more than a final essay—they can inspect the full writing process replay (draft snapshots, thinking pauses, revisions), every AI hint requested, and recurring error patterns across grammar, structure, and argumentation.',
    },
    {
      q:
        lang === 'de'
          ? 'Wie erfüllt Mesophia die DSGVO (GDPR) für Schulen?'
          : 'How does Mesophia stay GDPR-compliant for European schools?',
      a:
        lang === 'de'
          ? 'Alle Daten werden für EU-Central (Frankfurt) ausgelegt, ein automatischer PII-Scrubber maskiert versehentlich eingegebene Namen oder Telefonnummern vor KI-Anfragen, und Lehrkräfte können Daten jederzeit gemäß Art. 17 & 20 exportieren oder löschen.'
          : 'Infrastructure is designed for EU-Central (Frankfurt) hosting, an automatic PII Scrubber masks any accidental names, emails, or phone numbers before AI calls, and teachers have one-click GDPR Article 17 erasure and Article 20 data export.',
    },
    {
      q:
        lang === 'de'
          ? 'Wie erhalte ich ein Lehrkräfte-Konto für meine Schule?'
          : 'How do teachers get an account on Mesophia?',
      a:
        lang === 'de'
          ? 'Aus Sicherheitsgründen werden Lehrkräfte-Konten zentral von der Schuladministration im Admin-Bereich angelegt. Sobald Ihr Konto eingerichtet ist, können Sie sich sofort per E-Mail oder Google anmelden und Klassen erstellen.'
          : 'For school security, teacher accounts are provisioned directly by your school administrator in the Admin Console. Once created, teachers can sign in immediately and start creating classrooms, assignments, and student codes.',
    },
  ];

  return (
    <section className="py-12 sm:py-16 lg:py-24 bg-[#F5F1E8] border-t border-[#DDD5C5]">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 space-y-14 sm:space-y-16">
        <FadeUp className="mx-auto max-w-2xl text-center">
          <p className="text-xs font-semibold uppercase tracking-widest text-[#C89D3C]">
            {lang === 'de' ? 'Über Mesophia' : 'About Mesophia'}
          </p>
          <h2 className="mt-2 text-2xl sm:text-4xl font-semibold tracking-tight text-[#0F3D2E]">
            {lang === 'de'
              ? 'Was Mesophia ist — auf einen Blick'
              : 'What Mesophia is — explained simply'}
          </h2>
          <div className="mx-auto my-4 h-0.5 w-16 rounded-full bg-[#C89D3C]" />
          <p className="text-sm sm:text-base text-[#5C6660] leading-relaxed">
            {lang === 'de'
              ? 'Eine spezialisierte Schreib- und Lernplattform für Schulen, die Handschrift, sokratische KI-Impulse und europäischen Datenschutz verbindet.'
              : 'A purpose-built writing platform for schools that brings together natural handwriting, Socratic AI coaching, and strict European data privacy.'}
          </p>
        </FadeUp>

        {/* 6-Card Feature Summary Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {cards.map((card, idx) => (
            <FadeUp key={card.title} delay={idx * 0.05} yOffset={14}>
              <motion.div
                whileHover={{ y: -4 }}
                transition={{ duration: 0.25 }}
                className="group h-full rounded-3xl border border-[#DDD5C5] bg-[#FBF9F5] p-6 sm:p-7 shadow-sm hover:border-[#C89D3C]/70 hover:shadow-lg transition-all flex flex-col justify-between gap-5"
              >
                <div className="space-y-4">
                  <div className="flex items-center justify-between gap-2">
                    <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-[#0F3D2E] text-[#FBF9F5] shadow-sm">
                      {card.icon}
                    </div>
                    <span className="rounded-full border border-[#C89D3C]/40 bg-[#C89D3C]/12 px-3 py-0.5 text-[11px] font-semibold text-[#0F3D2E]">
                      {card.badge}
                    </span>
                  </div>

                  <h3 className="text-lg font-semibold tracking-tight text-[#0F3D2E]">
                    {card.title}
                  </h3>

                  <p className="text-sm leading-relaxed text-[#5C6660]">{card.desc}</p>
                </div>

                <Link
                  href={card.href}
                  className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#0F3D2E] group-hover:text-[#C89D3C] transition-colors pt-2 border-t border-[#DDD5C5]/70"
                >
                  {lang === 'de' ? 'Mehr erfahren' : 'Learn more'}
                  <ArrowRight className="h-3.5 w-3.5 transition-transform group-hover:translate-x-0.5" />
                </Link>
              </motion.div>
            </FadeUp>
          ))}
        </div>

        {/* Interactive Q&A Accordion */}
        <FadeUp className="mx-auto max-w-4xl">
          <div className="text-center mb-8">
            <span className="inline-flex items-center gap-1.5 rounded-full border border-[#C89D3C]/45 bg-[#FBF9F5] px-3 py-1 text-xs font-semibold text-[#0F3D2E] shadow-sm">
              <HelpCircle className="h-3.5 w-3.5 text-[#C89D3C]" />
              {lang === 'de' ? 'Häufige Fragen (FAQ)' : 'Questions & Answers'}
            </span>
            <h3 className="mt-3 font-serif text-2xl sm:text-3xl font-semibold tracking-tight text-[#0F3D2E]">
              {lang === 'de'
                ? 'Alles, was Lehrkräfte & Schulen wissen möchten'
                : 'Frequently Asked Questions'}
            </h3>
            <p className="mt-2 text-sm text-[#5C6660]">
              {lang === 'de'
                ? 'Klicken Sie auf das Plus-Symbol (+), um die Antwort anzuzeigen.'
                : 'Click the plus (+) icon next to any question to reveal the answer.'}
            </p>
          </div>

          <div className="space-y-3">
            {faqs.map((item, idx) => {
              const isOpen = openFaq === idx;
              return (
                <div
                  key={item.q}
                  className={`rounded-2xl border transition-colors ${
                    isOpen
                      ? 'border-[#C89D3C]/70 bg-[#FBF9F5] shadow-sm'
                      : 'border-[#DDD5C5] bg-[#FBF9F5]/85 hover:border-[#C89D3C]/50'
                  }`}
                >
                  <button
                    type="button"
                    onClick={() => setOpenFaq(isOpen ? null : idx)}
                    aria-expanded={isOpen}
                    className="flex w-full items-center justify-between gap-4 px-5 py-4 sm:px-6 sm:py-5 text-left"
                  >
                    <span className="text-sm sm:text-base font-semibold text-[#0F3D2E]">
                      {item.q}
                    </span>
                    <span
                      className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-xl border transition-colors ${
                        isOpen
                          ? 'border-[#0F3D2E] bg-[#0F3D2E] text-[#FBF9F5]'
                          : 'border-[#DDD5C5] bg-[#F5F1E8] text-[#0F3D2E]'
                      }`}
                    >
                      {isOpen ? (
                        <Minus className="h-4 w-4" strokeWidth={2} />
                      ) : (
                        <Plus className="h-4 w-4" strokeWidth={2} />
                      )}
                    </span>
                  </button>

                  <AnimatePresence initial={false}>
                    {isOpen && (
                      <motion.div
                        initial={{ height: 0, opacity: 0 }}
                        animate={{ height: 'auto', opacity: 1 }}
                        exit={{ height: 0, opacity: 0 }}
                        transition={{ duration: 0.25, ease: [0.22, 1, 0.36, 1] }}
                        className="overflow-hidden"
                      >
                        <div className="border-t border-[#DDD5C5]/70 px-5 py-4 sm:px-6 sm:py-4 text-sm leading-relaxed text-[#5C6660]">
                          {item.a}
                        </div>
                      </motion.div>
                    )}
                  </AnimatePresence>
                </div>
              );
            })}
          </div>
        </FadeUp>
      </div>
    </section>
  );
}
