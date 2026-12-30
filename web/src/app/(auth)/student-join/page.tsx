'use client';

import React, { useEffect } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { toast } from 'sonner';
import {
  ShieldCheck,
  ArrowLeft,
  ArrowRight,
  Feather,
  Loader2,
  PenTool,
  Sparkles,
  KeyRound,
} from 'lucide-react';
import { api } from '@/lib/api';
import { useAuthStore } from '@/store/auth-store';
import { studentJoinFormSchema, type StudentJoinFormValues } from '@/lib/schemas';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { FieldError } from '@/components/ui/field-error';

export default function StudentJoinPage() {
  const router = useRouter();
  const { user, checked, fetchMe, setAuth } = useAuthStore();

  useEffect(() => {
    if (user) {
      router.replace(user.role === 'admin' ? '/admin' : '/dashboard');
      return;
    }
    if (!checked && typeof window !== 'undefined' && localStorage.getItem('mesophia_token')) {
      fetchMe().then((u) => {
        if (u) {
          router.replace(u.role === 'admin' ? '/admin' : '/dashboard');
        }
      });
    }
  }, [user, checked, fetchMe, router]);

  const form = useForm<StudentJoinFormValues>({
    resolver: zodResolver(studentJoinFormSchema),
    mode: 'onTouched',
    defaultValues: { joinCode: '', pseudonymId: '' },
  });

  const onSubmit = async (values: StudentJoinFormValues) => {
    try {
      const { data } = await api.post('/students/join', {
        classCode: values.joinCode.trim().toUpperCase(),
        pseudonymId: values.pseudonymId.trim(),
      });
      setAuth(data.user, data.accessToken);
      toast.success(`Welcome, ${data.user.pseudonymId || values.pseudonymId}!`);
      router.replace('/dashboard');
    } catch (err: any) {
      toast.error(err.response?.data?.message || 'Could not join class. Check your Class Code and Pseudonym ID.');
    }
  };

  return (
    <div className="parchment-texture min-h-screen flex flex-col items-center justify-center p-4 sm:p-6">
      <div className="w-full max-w-4xl">
        {/* Top Navigation Row */}
        <div className="mb-4 flex items-center justify-between">
          <Link
            href="/"
            className="inline-flex items-center gap-1.5 text-xs font-medium text-[#5C6660] hover:text-[#0F3D2E] transition-colors"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            Back to Home
          </Link>
        </div>

        {/* 2-Column Split Card matching /login */}
        <div className="grid grid-cols-1 lg:grid-cols-12 overflow-hidden rounded-3xl border border-[#DDD5C5] bg-[#FBF9F5] shadow-xl shadow-[#0F3D2E]/[0.06]">
          {/* Left Panel (Deep Forest Green Brand Panel) */}
          <div className="hidden lg:flex lg:col-span-5 flex-col justify-between bg-[#0F3D2E] p-9 text-[#FBF9F5]">
            <div>
              <Link href="/" className="inline-flex items-center gap-2.5">
                <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#FBF9F5]/12 border border-[#C89D3C]/35 text-[#FBF9F5]">
                  <Feather className="h-5 w-5" strokeWidth={1.75} />
                </div>
                <span className="text-xl font-semibold tracking-tight">Mesophia</span>
              </Link>

              <div className="my-7 h-0.5 w-14 rounded-full bg-[#C89D3C]" />

              <h2 className="text-2xl font-semibold leading-snug tracking-tight">
                Your quiet studio for handwriting &amp; clear thinking.
              </h2>
              <p className="mt-3 text-sm leading-relaxed text-[#FBF9F5]/75">
                Enter the Class Code and Pseudonym ID from your teacher to open your assignments—no email or real name needed.
              </p>
            </div>

            <div className="space-y-4 pt-8 border-t border-[#FBF9F5]/15">
              {[
                {
                  icon: <KeyRound className="h-4 w-4 text-[#C89D3C]" />,
                  title: 'Pseudonymized Login',
                  desc: 'Only your Class Code & Pseudonym ID are required',
                },
                {
                  icon: <PenTool className="h-4 w-4 text-[#C89D3C]" />,
                  title: 'Apple Pencil & Keyboard',
                  desc: 'Write naturally on tablet or type with 4s autosave',
                },
                {
                  icon: <Sparkles className="h-4 w-4 text-[#C89D3C]" />,
                  title: 'Socratic AI Hints',
                  desc: 'Helpful guiding questions whenever you get stuck',
                },
              ].map((item) => (
                <div key={item.title} className="flex items-start gap-3">
                  <div className="mt-0.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-[#FBF9F5]/10">
                    {item.icon}
                  </div>
                  <div>
                    <p className="text-xs font-semibold text-[#FBF9F5]">{item.title}</p>
                    <p className="text-[11px] text-[#FBF9F5]/70">{item.desc}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Right Panel (Cream Form Card) */}
          <div className="lg:col-span-7 p-6 sm:p-10 flex flex-col justify-center">
            {/* Mobile Brand Header */}
            <div className="mb-6 flex items-center gap-2.5 lg:hidden">
              <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-[#0F3D2E] text-[#FBF9F5]">
                <Feather className="h-4.5 w-4.5" strokeWidth={1.75} />
              </div>
              <div>
                <p className="text-base font-semibold text-[#0F3D2E] leading-none">Mesophia</p>
                <p className="text-[11px] text-[#5C6660] mt-0.5">Student Writing Studio</p>
              </div>
            </div>

            <div className="mb-6">
              <div className="mb-3 inline-flex items-center gap-1.5 rounded-full border border-[#C89D3C]/45 bg-[#C89D3C]/12 px-3 py-0.5 text-[11px] font-semibold text-[#0F3D2E]">
                <ShieldCheck className="h-3.5 w-3.5 text-[#C89D3C]" />
                Pseudonymized Login
              </div>
              <h1 className="text-2xl font-semibold tracking-tight text-[#1C2420]">
                Student Access
              </h1>
              <p className="mt-1 text-sm text-[#5C6660]">
                GDPR-friendly login — enter the Class Code and Pseudonym ID provided by your teacher.
              </p>
            </div>

            <form onSubmit={form.handleSubmit(onSubmit)} noValidate className="space-y-4">
              <div className="space-y-1.5">
                <Label htmlFor="joinCode">Class Code</Label>
                <Input
                  id="joinCode"
                  placeholder="e.g., BIO-10A"
                  className="font-mono uppercase"
                  {...form.register('joinCode', {
                    onChange: (e) => {
                      e.target.value = e.target.value.toUpperCase();
                    },
                  })}
                  aria-invalid={!!form.formState.errors.joinCode}
                />
                <FieldError message={form.formState.errors.joinCode?.message} />
              </div>

              <div className="space-y-1.5">
                <Label htmlFor="pseudonymId">Pseudonym ID</Label>
                <Input
                  id="pseudonymId"
                  placeholder="e.g., Student_04"
                  {...form.register('pseudonymId')}
                  aria-invalid={!!form.formState.errors.pseudonymId}
                />
                <FieldError message={form.formState.errors.pseudonymId?.message} />
              </div>

              <Button type="submit" className="w-full h-11 mt-2" disabled={form.formState.isSubmitting}>
                {form.formState.isSubmitting ? (
                  <>
                    <Loader2 className="h-4 w-4 animate-spin" />
                    Joining classroom...
                  </>
                ) : (
                  <>
                    Enter Workspace
                    <ArrowRight className="h-4 w-4" />
                  </>
                )}
              </Button>
            </form>

            <div className="mt-6 pt-5 border-t border-[#DDD5C5] flex flex-col sm:flex-row items-center justify-between gap-2 text-xs">
              <Link
                href="/login"
                className="inline-flex items-center gap-1.5 font-medium text-[#5C6660] hover:text-[#0F3D2E] transition-colors"
              >
                <ArrowLeft className="h-3.5 w-3.5" />
                Back to Teacher / Admin Login
              </Link>
              <Link
                href="/demo"
                className="font-medium text-[#0F3D2E] hover:text-[#C89D3C] transition-colors"
              >
                Need demo credentials?
              </Link>
            </div>
          </div>
        </div>

        <p className="mt-5 text-center text-[11px] text-[#5C6660]">
          Hosted for EU-Central (Frankfurt) · Zero student emails stored · GDPR Article 17 &amp; 20 ready
        </p>
      </div>
    </div>
  );
}
