'use client';

import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import {
  LayoutDashboard,
  Users,
  FileText,
  AlarmClock,
  PenTool,
  Sparkles,
  BarChart3,
  ShieldCheck,
  Menu,
  LogOut,
  Feather,
  Loader2,
} from 'lucide-react';
import { cn } from '@/lib/utils';
import { useAuthStore } from '@/store/auth-store';
import { useDataCacheStore } from '@/store/data-cache-store';
import { Sheet, SheetContent, SheetTrigger } from '@/components/ui/sheet';
import { Button } from '@/components/ui/button';
import { PageLoader } from '@/components/ui/page-loader';

const navItems = [
  { href: '/dashboard', label: 'Dashboard', icon: LayoutDashboard },
  { href: '/classrooms', label: 'My Classes', icon: Users },
  { href: '/assignments', label: 'Assignments', icon: FileText },
  { href: '/due-soon', label: 'Due Soon', icon: AlarmClock },
  { href: '/write', label: 'Writing Canvas', icon: PenTool },
  { href: '/ai-hints', label: 'AI Hints', icon: Sparkles },
  { href: '/progress', label: 'Progress', icon: BarChart3 },
  { href: '/gdpr', label: 'GDPR / Settings', icon: ShieldCheck },
];

export function AppShell({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const router = useRouter();
  const { user, checked, fetchMe, logout } = useAuthStore();
  const { invalidateAll } = useDataCacheStore();
  const [mobileOpen, setMobileOpen] = useState(false);
  const [pendingHref, setPendingHref] = useState<string | null>(null);
  const [signingOut, setSigningOut] = useState(false);

  useEffect(() => {
    setPendingHref(null);
  }, [pathname]);

  const isTeacherOnlyRoute =
    pathname.startsWith('/classrooms') || pathname.startsWith('/review');

  useEffect(() => {
    if (!checked) {
      fetchMe().then((u) => {
        if (!u) {
          router.replace('/login');
        } else if (u.role === 'admin') {
          router.replace('/admin');
        } else if (u.role === 'student' && isTeacherOnlyRoute) {
          router.replace('/dashboard');
        }
      });
    } else if (!user) {
      router.replace('/login');
    } else if (user.role === 'admin') {
      router.replace('/admin');
    } else if (user.role === 'student' && isTeacherOnlyRoute) {
      router.replace('/dashboard');
    }
  }, [checked, user, fetchMe, router, isTeacherOnlyRoute]);

  const handleLogout = async () => {
    setSigningOut(true);
    try {
      invalidateAll();
      await logout();
      router.replace('/');
    } finally {
      setSigningOut(false);
    }
  };

  const SidebarInner = ({ onNavigate }: { onNavigate?: () => void }) => (
    <div className="flex h-full min-h-0 flex-col justify-between overflow-hidden bg-[#FBF9F5] px-4 py-6">
      <Link
        href="/dashboard"
        prefetch={true}
        onClick={() => {
          setPendingHref('/dashboard');
          onNavigate?.();
        }}
        className="mb-6 shrink-0 flex items-center gap-2.5 px-2"
      >
        <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-[#0F3D2E] text-[#FBF9F5] shadow-sm">
          <Feather className="h-4.5 w-4.5" strokeWidth={1.75} />
        </div>
        <div>
          <p className="text-base font-semibold tracking-tight text-[#0F3D2E] leading-none">
            Mesophia
          </p>
          <p className="text-[11px] text-[#5C6660] mt-0.5">Writing Studio</p>
        </div>
      </Link>

      <nav className="flex-1 overflow-y-auto min-h-0 space-y-1 pr-1">
        {navItems
          .filter((item) => !(user?.role === 'student' && item.href === '/classrooms'))
          .map((item) => {
          const effectivePath = pendingHref ?? pathname;
          const active =
            effectivePath === item.href ||
            (item.href !== '/dashboard' && effectivePath.startsWith(item.href));
          const Icon = item.icon;
          return (
            <Link
              key={item.href}
              href={item.href}
              prefetch={true}
              onClick={() => {
                setPendingHref(item.href);
                onNavigate?.();
              }}
              className={cn(
                'flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm transition-colors',
                active
                  ? 'bg-[#ECE6D9] font-semibold text-[#0F3D2E]'
                  : 'text-[#5C6660] hover:bg-[#ECE6D9]/55 hover:text-[#1C2420]',
              )}
            >
              <Icon className="h-4 w-4 shrink-0" strokeWidth={1.75} />
              <span className="flex-1">{item.label}</span>
            </Link>
          );
        })}
      </nav>

      <div className="pt-4 shrink-0 space-y-3">
        <div className="rounded-2xl border border-[#DDD5C5] bg-[#F5F1E8] p-4 text-center">
          <div className="mx-auto mb-2.5 flex h-10 w-10 items-center justify-center rounded-xl bg-[#0F3D2E] text-[#FBF9F5]">
            <ShieldCheck className="h-5 w-5" strokeWidth={1.6} />
          </div>
          {user?.role === 'student' ? (
            <>
              <p className="text-xs font-semibold text-[#0F3D2E]">
                {user.pseudonymId || 'Student'}
              </p>
              <p className="mt-0.5 text-[11px] text-[#5C6660]">
                {user.joinCode || 'EU-Central'} · Pseudonymized
              </p>
            </>
          ) : (
            <>
              <p className="text-xs font-semibold text-[#0F3D2E]">
                EU Privacy Ready
              </p>
              <p className="mt-0.5 text-[11px] text-[#5C6660]">
                Frankfurt · GDPR Compliant
              </p>
            </>
          )}
        </div>

        <button
          onClick={handleLogout}
          disabled={signingOut}
          className="flex w-full items-center justify-center gap-2 rounded-xl border border-[#DDD5C5] bg-[#F7F4EE] px-3 py-2 text-xs font-medium text-[#5C6660] hover:bg-[#ECE6D9] hover:text-[#0F3D2E] transition-colors disabled:opacity-70 disabled:cursor-not-allowed disabled:pointer-events-none"
        >
          {signingOut ? (
            <>
              <Loader2 className="h-3.5 w-3.5 animate-spin" />
              Signing out...
            </>
          ) : (
            <>
              <LogOut className="h-3.5 w-3.5" strokeWidth={1.75} />
              Sign Out
            </>
          )}
        </button>
      </div>
    </div>
  );

  if (!checked || !user || user.role === 'admin' || (user.role === 'student' && isTeacherOnlyRoute)) {
    return <PageLoader label="Verifying your session..." />;
  }

  return (
    <div className="min-h-screen bg-[#F5F1E8] flex">
      {/* Desktop Fixed Left Sidebar */}
      <aside className="hidden lg:flex lg:w-64 lg:flex-col lg:fixed lg:inset-y-0 h-screen border-r border-[#DDD5C5] bg-[#FBF9F5] z-30">
        <SidebarInner />
      </aside>

      {/* Main Content Area */}
      <div className="flex-1 flex flex-col lg:pl-64 min-w-0">
        {/* Mobile / Tablet Portrait Header */}
        <header className="sticky top-0 z-20 flex h-14 items-center justify-between border-b border-[#DDD5C5] bg-[#F5F1E8]/85 backdrop-blur-md px-4 lg:hidden">
          <div className="flex items-center gap-2.5">
            <Sheet open={mobileOpen} onOpenChange={setMobileOpen}>
              <SheetTrigger asChild>
                <Button variant="ghost" size="icon" aria-label="Open navigation">
                  <Menu className="h-5 w-5" />
                </Button>
              </SheetTrigger>
              <SheetContent side="left" className="p-0">
                <SidebarInner onNavigate={() => setMobileOpen(false)} />
              </SheetContent>
            </Sheet>
            <span className="text-sm font-semibold tracking-tight text-[#0F3D2E]">Mesophia</span>
          </div>
          <div className="flex items-center gap-2">
            <span className="rounded-full bg-[#ECE6D9] px-2.5 py-1 text-[11px] font-medium text-[#0F3D2E]">
              {user.role === 'student' ? user.pseudonymId : user.name || user.role}
            </span>
          </div>
        </header>

        <main className="flex-1 p-4 sm:p-6 lg:p-8 max-w-[1400px] w-full mx-auto">
          {children}
        </main>
      </div>
    </div>
  );
}
