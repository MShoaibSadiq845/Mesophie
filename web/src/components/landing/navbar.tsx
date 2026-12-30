'use client';

import React, { useEffect, useRef, useState } from 'react';
import Link from 'next/link';
import {
  Feather,
  Menu,
  X,
  ChevronDown,
  PenTool,
  Sparkles,
  FileText,
  PlayCircle,
  GraduationCap,
  Layers,
  Users,
  Clock,
  BarChart3,
  BookOpen,
  LogIn,
  KeyRound,
  ShieldCheck,
  Server,
  FileCheck2,
} from 'lucide-react';
import { AnimatePresence, motion } from 'framer-motion';
import { ScrollProgressBar } from '@/components/motion/ScrollReveal';

interface NavbarProps {
  lang: 'en' | 'de';
  onToggleLang: () => void;
}

interface NavDropdownItem {
  href: string;
  label: string;
  icon: React.ReactNode;
  accent?: string;
}

interface NavGroup {
  id: string;
  label: string;
  items: NavDropdownItem[];
}

export function LandingNavbar({ lang, onToggleLang }: NavbarProps) {
  const [mobileOpen, setMobileOpen] = useState(false);
  const [activeMenu, setActiveMenu] = useState<string | null>(null);
  const [mobileGroup, setMobileGroup] = useState<string | null>('studio');
  const navRef = useRef<HTMLDivElement>(null);
  const closeTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (navRef.current && !navRef.current.contains(e.target as Node)) {
        setActiveMenu(null);
      }
    };
    const handleEsc = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setActiveMenu(null);
    };
    document.addEventListener('mousedown', handleClickOutside);
    document.addEventListener('keydown', handleEsc);
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
      document.removeEventListener('keydown', handleEsc);
    };
  }, []);

  const openMenu = (id: string) => {
    if (closeTimerRef.current) clearTimeout(closeTimerRef.current);
    setActiveMenu(id);
  };

  const scheduleClose = () => {
    if (closeTimerRef.current) clearTimeout(closeTimerRef.current);
    closeTimerRef.current = setTimeout(() => setActiveMenu(null), 150);
  };

  const navGroups: NavGroup[] = [
    {
      id: 'studio',
      label: lang === 'de' ? 'Studio' : 'Studio',
      items: [
        {
          href: '/handwriting-canvas',
          label: lang === 'de' ? 'Handschrift-Canvas' : 'Handwriting Canvas',
          icon: <PenTool className="h-4 w-4 text-[#0F3D2E]" />,
        },
        {
          href: '/features',
          label: lang === 'de' ? 'Sokratischer KI-Tutor' : 'Socratic AI Tutor',
          icon: <Sparkles className="h-4 w-4 text-[#C89D3C]" />,
        },
        {
          href: '/#features',
          label: lang === 'de' ? 'MyScript Handschrift-OCR' : 'MyScript OCR',
          icon: <FileText className="h-4 w-4 text-[#0F3D2E]" />,
        },
        {
          href: '/demo',
          label: lang === 'de' ? 'Interaktive Demo' : 'Interactive Demo',
          icon: <PlayCircle className="h-4 w-4 text-[#0F3D2E]" />,
        },
        {
          href: '/student-join',
          label: lang === 'de' ? 'Schüler-Zugang' : 'Student Access',
          icon: <GraduationCap className="h-4 w-4 text-[#C89D3C]" />,
        },
      ],
    },
    {
      id: 'solutions',
      label: lang === 'de' ? 'Lösungen' : 'Solutions',
      items: [
        {
          href: '/how-it-works',
          label: lang === 'de' ? 'So funktioniert es' : 'How It Works',
          icon: <Layers className="h-4 w-4 text-[#0F3D2E]" />,
        },
        {
          href: '/for-teachers',
          label: lang === 'de' ? 'Für Lehrkräfte' : 'For Teachers',
          icon: <Users className="h-4 w-4 text-[#0F3D2E]" />,
        },
        {
          href: '/#teachers',
          label: lang === 'de' ? 'Schreibprozess-Replay' : 'Writing Process Replay',
          icon: <Clock className="h-4 w-4 text-[#C89D3C]" />,
        },
        {
          href: '/#features',
          label: lang === 'de' ? 'Lernanalysen' : 'Learning Analytics',
          icon: <BarChart3 className="h-4 w-4 text-[#0F3D2E]" />,
        },
      ],
    },
    {
      id: 'schools',
      label: lang === 'de' ? 'Schulen' : 'Schools',
      items: [
        {
          href: '/for-teachers',
          label: lang === 'de' ? 'Klassen & Codes' : 'Classrooms & Codes',
          icon: <BookOpen className="h-4 w-4 text-[#0F3D2E]" />,
        },
        {
          href: '/login',
          label: lang === 'de' ? 'Lehrkräfte-Login' : 'Teacher Login',
          icon: <LogIn className="h-4 w-4 text-[#0F3D2E]" />,
        },
        {
          href: '/student-join',
          label: lang === 'de' ? 'Klassencode-Login' : 'Class Code Login',
          icon: <KeyRound className="h-4 w-4 text-[#C89D3C]" />,
        },
      ],
    },
    {
      id: 'privacy',
      label: lang === 'de' ? 'Datenschutz' : 'Privacy & GDPR',
      items: [
        {
          href: '/zero-email-privacy',
          label: lang === 'de' ? 'Keine Schüler-E-Mails' : 'Zero-Email Privacy',
          icon: <ShieldCheck className="h-4 w-4 text-[#0F3D2E]" />,
        },
        {
          href: '/eu-hosting',
          label: lang === 'de' ? 'EU-Hosting (Frankfurt)' : 'EU-Central Hosting',
          icon: <Server className="h-4 w-4 text-[#C89D3C]" />,
        },
        {
          href: '/privacy',
          label: lang === 'de' ? 'DSGVO & Datenexport' : 'GDPR & Data Export',
          icon: <FileCheck2 className="h-4 w-4 text-[#0F3D2E]" />,
        },
      ],
    },
  ];

  return (
    <header className="sticky top-0 z-50 border-b border-[#DDD5C5] bg-[#F5F1E8]/85 backdrop-blur-md">
      <div
        ref={navRef}
        className="mx-auto flex h-16 max-w-7xl items-center justify-between px-4 sm:px-6 lg:px-8"
      >
        {/* Left: Brand Logo */}
        <Link href="/" className="flex items-center gap-2.5 shrink-0 group">
          <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-[#0F3D2E] text-white shadow-sm transition-transform duration-200 group-hover:scale-105">
            <Feather className="h-4.5 w-4.5" strokeWidth={1.75} />
          </div>
          <span className="text-lg font-semibold tracking-tight text-[#0F3D2E]">
            Mesophia
          </span>
        </Link>

        {/* Center: Desktop Dropdown Menus */}
        <nav className="hidden lg:flex items-center gap-2">
          {navGroups.map((group) => {
            const isOpen = activeMenu === group.id;
            return (
              <div
                key={group.id}
                className="relative"
                onMouseEnter={() => openMenu(group.id)}
                onMouseLeave={scheduleClose}
              >
                <button
                  type="button"
                  onClick={() => setActiveMenu(isOpen ? null : group.id)}
                  aria-expanded={isOpen}
                  className={`inline-flex items-center gap-1.5 rounded-xl px-3.5 py-2 text-sm font-medium transition-all whitespace-nowrap ${
                    isOpen
                      ? 'bg-[#ECE6D9] text-[#0F3D2E] ring-1 ring-[#0F3D2E]/25 shadow-sm'
                      : 'text-[#5C6660] hover:bg-[#ECE6D9]/60 hover:text-[#0F3D2E]'
                  }`}
                >
                  <span>{group.label}</span>
                  <ChevronDown
                    className={`h-3.5 w-3.5 transition-transform duration-200 ${
                      isOpen ? 'rotate-180 text-[#0F3D2E]' : ''
                    }`}
                  />
                </button>

                <AnimatePresence>
                  {isOpen && (
                    <motion.div
                      initial={{ opacity: 0, y: 8, scale: 0.97 }}
                      animate={{ opacity: 1, y: 0, scale: 1 }}
                      exit={{ opacity: 0, y: 6, scale: 0.97 }}
                      transition={{ duration: 0.18, ease: [0.22, 1, 0.36, 1] }}
                      className="absolute left-0 top-full pt-2.5 z-50 w-64"
                    >
                      <div className="relative rounded-2xl border border-[#DDD5C5] bg-[#FBF9F5]/95 backdrop-blur-xl p-2 shadow-xl shadow-[#0F3D2E]/10">
                        {/* Subtle top caret */}
                        <div className="absolute -top-1.5 left-6 h-3 w-3 rotate-45 border-l border-t border-[#DDD5C5] bg-[#FBF9F5]" />

                        <div className="relative z-10 space-y-0.5">
                          {group.items.map((item) => (
                            <Link
                              key={`${group.id}-${item.label}`}
                              href={item.href}
                              onClick={() => setActiveMenu(null)}
                              className="group/item flex items-center gap-3 rounded-xl px-2.5 py-2 text-sm font-medium text-[#1C2420] hover:bg-[#ECE6D9]/80 hover:text-[#0F3D2E] transition-colors"
                            >
                              <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-xl border border-[#DDD5C5] bg-[#F5F1E8] shadow-xs transition-transform duration-150 group-hover/item:scale-105 group-hover/item:border-[#C89D3C]/60">
                                {item.icon}
                              </span>
                              <span className="truncate">{item.label}</span>
                            </Link>
                          ))}
                        </div>
                      </div>
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>
            );
          })}
        </nav>

        {/* Right: Actions (Desktop) */}
        <div className="hidden lg:flex items-center gap-3 shrink-0">
          <button
            type="button"
            onClick={onToggleLang}
            className="rounded-full border border-[#DDD5C5] bg-[#FBF9F5] px-3 py-1 text-xs font-semibold text-[#1C2420] hover:border-[#C89D3C] hover:text-[#0F3D2E] transition-colors"
            aria-label="Toggle language"
          >
            {lang === 'en' ? 'DE / EN' : 'EN / DE'}
          </button>
          <Link
            href="/login"
            className="rounded-xl px-3.5 py-2 text-sm font-medium text-[#5C6660] hover:bg-[#ECE6D9]/70 hover:text-[#0F3D2E] transition-colors whitespace-nowrap"
          >
            {lang === 'de' ? 'Anmelden' : 'Login'}
          </Link>
          <Link
            href="/student-join"
            className="rounded-xl bg-[#0F3D2E] px-4 py-2 text-sm font-medium text-[#FBF9F5] shadow-sm hover:bg-[#0A2A1F] hover:-translate-y-[1px] transition-all whitespace-nowrap"
          >
            {lang === 'de' ? 'Schüler-Zugang' : 'Student Access'}
          </Link>
        </div>

        {/* Mobile / Tablet Hamburger */}
        <div className="flex lg:hidden items-center gap-2">
          <button
            type="button"
            onClick={onToggleLang}
            className="rounded-full border border-[#DDD5C5] bg-[#FBF9F5] px-2.5 py-1 text-[11px] font-semibold text-[#1C2420]"
          >
            {lang === 'en' ? 'DE' : 'EN'}
          </button>
          <button
            type="button"
            onClick={() => setMobileOpen((prev) => !prev)}
            className="rounded-xl p-2 text-[#1C2420] hover:bg-[#ECE6D9]/70"
            aria-label="Toggle navigation menu"
          >
            {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
        </div>
      </div>

      {/* Sleek Scroll Progress Bar right under the sticky navbar */}
      <ScrollProgressBar />

      {/* Mobile Drawer */}
      <AnimatePresence>
        {mobileOpen && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: 'auto' }}
            exit={{ opacity: 0, height: 0 }}
            transition={{ duration: 0.22, ease: [0.22, 1, 0.36, 1] }}
            className="lg:hidden overflow-hidden border-t border-[#DDD5C5] bg-[#FBF9F5] shadow-lg"
          >
            <div className="max-h-[75vh] overflow-y-auto px-4 pb-5 pt-3">
              <div className="space-y-1.5">
                {navGroups.map((group) => {
                  const isExpanded = mobileGroup === group.id;
                  return (
                    <div
                      key={group.id}
                      className="rounded-2xl border border-[#DDD5C5]/70 bg-[#F5F1E8]/60 overflow-hidden"
                    >
                      <button
                        type="button"
                        onClick={() => setMobileGroup(isExpanded ? null : group.id)}
                        className="flex w-full items-center justify-between px-3.5 py-2.5 text-sm font-semibold text-[#0F3D2E]"
                      >
                        <span>{group.label}</span>
                        <ChevronDown
                          className={`h-4 w-4 transition-transform duration-200 ${
                            isExpanded ? 'rotate-180' : ''
                          }`}
                        />
                      </button>
                      {isExpanded && (
                        <div className="border-t border-[#DDD5C5]/70 bg-[#FBF9F5] p-1.5 space-y-0.5">
                          {group.items.map((item) => (
                            <Link
                              key={`${group.id}-m-${item.label}`}
                              href={item.href}
                              onClick={() => setMobileOpen(false)}
                              className="flex items-center gap-2.5 rounded-xl px-2.5 py-2 text-sm text-[#1C2420] hover:bg-[#ECE6D9]/60 hover:text-[#0F3D2E]"
                            >
                              <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-lg border border-[#DDD5C5] bg-[#F5F1E8]">
                                {item.icon}
                              </span>
                              <span>{item.label}</span>
                            </Link>
                          ))}
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>

              <div className="mt-4 flex flex-col gap-2 border-t border-[#DDD5C5] pt-4">
                <Link
                  href="/login"
                  onClick={() => setMobileOpen(false)}
                  className="w-full rounded-xl border border-[#DDD5C5] bg-[#F7F4EE] px-4 py-2.5 text-center text-sm font-medium text-[#1C2420] hover:bg-[#ECE6D9]/70"
                >
                  {lang === 'de' ? 'Anmelden' : 'Login'}
                </Link>
                <Link
                  href="/student-join"
                  onClick={() => setMobileOpen(false)}
                  className="w-full rounded-xl bg-[#0F3D2E] px-4 py-2.5 text-center text-sm font-medium text-[#FBF9F5] hover:bg-[#0A2A1F]"
                >
                  {lang === 'de' ? 'Schüler-Zugang' : 'Student Access'}
                </Link>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </header>
  );
}
