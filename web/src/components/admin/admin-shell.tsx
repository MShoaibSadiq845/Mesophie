'use client';

import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import {
  LayoutDashboard,
  Users,
  UserPlus,
  GraduationCap,
  FolderKanban,
  ShieldAlert,
  ArrowLeft,
  LogOut,
  Menu,
  Feather,
  ShieldCheck,
  Loader2,
} from 'lucide-react';
import { cn } from '@/lib/utils';
import { useAuthStore } from '@/store/auth-store';
import { useDataCacheStore } from '@/store/data-cache-store';
import { Sheet, SheetContent, SheetTrigger } from '@/components/ui/sheet';
import { Button } from '@/components/ui/button';
import { PageLoader } from '@/components/ui/page-loader';

const adminNav = [
  { href: '/admin', label: 'Overview', icon: LayoutDashboard, exact: true },
  { href: '/admin/teachers', label: 'Teachers', icon: Users, exact: true },
  { href: '/admin/add-teacher', label: 'Add Teacher', icon: UserPlus },
  { href: '/admin/students', label: 'Students', icon: GraduationCap },
  { href: '/admin/data', label: 'Classrooms & Assignments', icon: FolderKanban },
  { href: '/admin/restrictions', label: 'Restrictions Log', icon: ShieldAlert },
];

export function AdminShell({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const router = useRouter();
  const { user, checked, fetchMe, logout } = useAuthStore();
  const [mobileOpen, setMobileOpen] = useState(false);
  const [loggingOut, setLoggingOut] = useState(false);

  useEffect(() => {
    if (!checked) {
      fetchMe().then((u) => {
        if (!u) {
          router.replace('/login');
        } else if (u.role !== 'admin') {
          router.replace('/dashboard');
        }
      });
    } else if (!user) {
      router.replace('/login');
    } else if (user.role !== 'admin') {
      router.replace('/dashboard');
    }
  }, [checked, user, fetchMe, router]);

  const handleLogout = async () => {
    setLoggingOut(true);
    try {
      useDataCacheStore.getState().invalidateAll();
      await logout();
      router.replace('/');
    } finally {
      setLoggingOut(false);
    }
  };

  if (!checked || !user || user.role !== 'admin') {
    return <PageLoader label="Verifying administrator access..." />;
  }

  const SidebarInner = ({ onNavigate }: { onNavigate?: () => void }) => (
    <div className="flex h-full flex-col bg-[#FBF9F5] px-4 py-6">
      <Link href="/admin" onClick={onNavigate} className="mb-7 flex items-center gap-2.5 px-2">
        <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-[#0F3D2E] text-[#FBF9F5] shadow-sm">
          <Feather className="h-4.5 w-4.5" strokeWidth={1.75} />
        </div>
        <div>
          <p className="text-base font-semibold tracking-tight text-[#0F3D2E] leading-none">
            Mesophia
          </p>
          <p className="text-[11px] font-medium text-[#C89D3C] mt-0.5">Admin Console</p>
        </div>
      </Link>

      <nav className="flex-1 space-y-1">
        {adminNav.map((item) => {
          const active = item.exact ? pathname === item.href : pathname.startsWith(item.href);
          const Icon = item.icon;
          return (
            <Link
              key={item.href}
              href={item.href}
              onClick={onNavigate}
              className={cn(
                'flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm transition-colors',
                active
                  ? 'bg-[#ECE6D9] font-semibold text-[#0F3D2E]'
                  : 'text-[#5C6660] hover:bg-[#ECE6D9]/55 hover:text-[#1C2420]',
              )}
            >
              <Icon className="h-4 w-4 shrink-0" strokeWidth={1.75} />
              <span>{item.label}</span>
            </Link>
          );
        })}

        <div className="pt-4 mt-4 border-t border-[#DDD5C5]">
          <Link
            href="/"
            onClick={onNavigate}
            className="flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm text-[#5C6660] hover:bg-[#ECE6D9]/55 hover:text-[#0F3D2E] transition-colors"
          >
            <ArrowLeft className="h-4 w-4 shrink-0" strokeWidth={1.75} />
            <span>Back to Main Site</span>
          </Link>
        </div>
      </nav>

      <div className="mt-6 space-y-3">
        <div className="rounded-2xl border border-[#C89D3C]/40 bg-[#F5F1E8] p-3.5 text-center">
          <div className="mx-auto mb-2 flex h-9 w-9 items-center justify-center rounded-xl bg-[#0F3D2E] text-[#FBF9F5]">
            <ShieldCheck className="h-4.5 w-4.5 text-[#C89D3C]" />
          </div>
          <p className="text-xs font-semibold text-[#0F3D2E] truncate">{user.name || 'Admin'}</p>
          <p className="text-[11px] text-[#5C6660] truncate">{user.email}</p>
        </div>

        <button
          onClick={handleLogout}
          disabled={loggingOut}
          className="flex w-full items-center justify-center gap-2 rounded-xl border border-[#DDD5C5] bg-[#F7F4EE] px-3 py-2 text-xs font-medium text-[#5C6660] hover:bg-[#ECE6D9] hover:text-[#0F3D2E] transition-colors disabled:opacity-70 disabled:cursor-not-allowed disabled:pointer-events-none"
        >
          {loggingOut ? (
            <>
              <Loader2 className="h-3.5 w-3.5 animate-spin" />
              Logging out...
            </>
          ) : (
            <>
              <LogOut className="h-3.5 w-3.5" strokeWidth={1.75} />
              Logout
            </>
          )}
        </button>
      </div>
    </div>
  );

  return (
    <div className="min-h-screen bg-[#F5F1E8] flex">
      <aside className="hidden lg:flex lg:w-64 lg:flex-col lg:fixed lg:inset-y-0 border-r border-[#DDD5C5] bg-[#FBF9F5] z-30">
        <SidebarInner />
      </aside>

      <div className="flex-1 flex flex-col lg:pl-64 min-w-0">
        <header className="sticky top-0 z-20 flex h-14 items-center justify-between border-b border-[#DDD5C5] bg-[#F5F1E8]/85 backdrop-blur-md px-4 lg:hidden">
          <div className="flex items-center gap-2.5">
            <Sheet open={mobileOpen} onOpenChange={setMobileOpen}>
              <SheetTrigger asChild>
                <Button variant="ghost" size="icon" aria-label="Open admin navigation">
                  <Menu className="h-5 w-5" />
                </Button>
              </SheetTrigger>
              <SheetContent side="left" className="p-0">
                <SidebarInner onNavigate={() => setMobileOpen(false)} />
              </SheetContent>
            </Sheet>
            <span className="text-sm font-semibold tracking-tight text-[#0F3D2E]">
              Mesophia Admin
            </span>
          </div>
          <span className="rounded-full bg-[#ECE6D9] px-2.5 py-1 text-[11px] font-semibold text-[#0F3D2E]">
            Admin
          </span>
        </header>

        <main className="flex-1 p-4 sm:p-6 lg:p-8 max-w-[1440px] w-full mx-auto">
          {children}
        </main>
      </div>
    </div>
  );
}
