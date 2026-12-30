'use client';

import React, { Suspense, useEffect, useState } from 'react';
import Link from 'next/link';
import { useRouter, useSearchParams } from 'next/navigation';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { toast } from 'sonner';
import {
  Feather,
  ShieldCheck,
  ArrowRight,
  ArrowLeft,
  Sparkles,
  PenTool,
  Loader2,
  Eye,
  EyeOff,
} from 'lucide-react';
import { api } from '@/lib/api';
import { useAuthStore } from '@/store/auth-store';
import { loginFormSchema, type LoginFormValues } from '@/lib/schemas';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { FieldError } from '@/components/ui/field-error';
import { PageLoader } from '@/components/ui/page-loader';

function LoginPageContent() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const { user, checked, setAuth, fetchMe } = useAuthStore();
  const [seeding, setSeeding] = useState(false);
  const [googleLoading, setGoogleLoading] = useState(false);
  const [showLoginPassword, setShowLoginPassword] = useState(false);

  useEffect(() => {
    if (searchParams.get('google_token') || searchParams.get('google_error') || searchParams.get('error')) {
      return;
    }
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
  }, [user, checked, fetchMe, router, searchParams]);

  useEffect(() => {
    const role = searchParams.get('role');
    const googleToken = searchParams.get('google_token');
    const googleError = searchParams.get('google_error');
    const authError = searchParams.get('error');

    if (googleToken) {
      localStorage.setItem('mesophia_token', googleToken);
      fetchMe().then((u) => {
        if (u) {
          toast.success('Signed in with Google!');
          router.replace(u.role === 'admin' ? '/admin' : '/dashboard');
        } else {
          toast.error('Google sign-in failed. Please try again.');
          router.replace('/login');
        }
      });
      return;
    }

    if (authError === 'not_authorized') {
      toast.error('No teacher account found for this Google email. Contact your administrator.');
      router.replace('/login');
      return;
    }

    if (googleError) {
      if (googleError === 'not_configured') {
        toast.info('Add GOOGLE_CLIENT_ID & GOOGLE_CLIENT_SECRET in .env to enable Google Sign-In.');
      } else {
        toast.error('Google Sign-In was cancelled or failed.');
      }
      router.replace('/login');
      return;
    }

    if (role === 'student') {
      router.replace('/student-join');
    }
  }, [searchParams, router, fetchMe]);

  const handleGoogleContinue = () => {
    setGoogleLoading(true);
    const apiBase = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:5000/api';
    window.location.href = `${apiBase}/auth/google`;
  };

  const loginForm = useForm<LoginFormValues>({
    resolver: zodResolver(loginFormSchema),
    mode: 'onTouched',
    defaultValues: { email: '', password: '' },
  });

  const onLoginSubmit = async (values: LoginFormValues) => {
    try {
      const { data } = await api.post('/auth/login', values);
      setAuth(data.user, data.accessToken);
      toast.success('Signed in successfully.');
      router.replace(data.user?.role === 'admin' ? '/admin' : '/dashboard');
    } catch (err: any) {
      toast.error(err.response?.data?.message || 'Invalid email or password.');
    }
  };

  const handleSeedDemo = async () => {
    setSeeding(true);
    try {
      const { data } = await api.post('/seed/demo');
      loginForm.setValue('email', data.teacherLogin.email, { shouldValidate: true });
      loginForm.setValue('password', data.teacherLogin.password, { shouldValidate: true });
      toast.success('Demo classroom BIO-10A loaded! Click Sign In.');
    } catch (err: any) {
      toast.error(err.response?.data?.message || 'Could not seed demo data. Check API/MongoDB connection.');
    } finally {
      setSeeding(false);
    }
  };

  return (
    <div className="parchment-texture min-h-screen flex flex-col items-center justify-center p-4 sm:p-6">
      <div className="w-full max-w-4xl">
        {/* Back to Home link */}
        <div className="mb-4 flex items-center justify-between">
          <Link
            href="/"
            className="inline-flex items-center gap-1.5 text-xs font-medium text-[#5C6660] hover:text-[#0F3D2E] transition-colors"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            Back to Home
          </Link>
          <span className="text-[11px] font-medium text-[#5C6660] hidden sm:inline">
            EU-Central · Frankfurt
          </span>
        </div>

        {/* 2-Column Split Card */}
        <div className="grid grid-cols-1 lg:grid-cols-12 overflow-hidden rounded-3xl border border-[#DDD5C5] bg-[#FBF9F5] shadow-xl shadow-[#0F3D2E]/[0.06]">
          {/* Left Panel (Desktop Brand Panel) */}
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
                Writing is the Beginning of Becoming.
              </h2>
              <p className="mt-3 text-sm leading-relaxed text-[#FBF9F5]/75">
                A calm, paper-like AI writing studio designed for classrooms that value deep thinking and student privacy.
              </p>
            </div>

            <div className="space-y-4 pt-8 border-t border-[#FBF9F5]/15">
              {[
                {
                  icon: <PenTool className="h-4 w-4 text-[#C89D3C]" />,
                  title: 'MyScript Handwriting',
                  desc: 'Smooth Apple Pencil & stylus recognition',
                },
                {
                  icon: <Sparkles className="h-4 w-4 text-[#C89D3C]" />,
                  title: 'Socratic AI Feedback',
                  desc: 'Guiding questions that build critical thinking',
                },
                {
                  icon: <ShieldCheck className="h-4 w-4 text-[#C89D3C]" />,
                  title: 'EU-Central GDPR Privacy',
                  desc: 'Zero student emails stored · Art. 17 & 20 ready',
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

          {/* Right Panel (Cream Login Card) */}
          <div className="lg:col-span-7 p-6 sm:p-10 flex flex-col justify-center">
            {/* Mobile Brand Header */}
            <div className="mb-6 flex items-center gap-2.5 lg:hidden">
              <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-[#0F3D2E] text-[#FBF9F5]">
                <Feather className="h-4.5 w-4.5" strokeWidth={1.75} />
              </div>
              <div>
                <p className="text-base font-semibold text-[#0F3D2E] leading-none">Mesophia</p>
                <p className="text-[11px] text-[#5C6660] mt-0.5">KI-gestützte Schreibförderung</p>
              </div>
            </div>

            <div className="mb-6">
              <span className="mb-2 inline-flex items-center gap-1.5 rounded-full border border-[#C89D3C]/45 bg-[#C89D3C]/12 px-3 py-0.5 text-[11px] font-semibold text-[#0F3D2E]">
                Teacher &amp; Admin Portal
              </span>
              <h1 className="text-2xl font-semibold tracking-tight text-[#1C2420]">
                Welcome back
              </h1>
              <p className="mt-1 text-sm text-[#5C6660]">
                Sign in with your school email and password.
              </p>
            </div>

            <form onSubmit={loginForm.handleSubmit(onLoginSubmit)} noValidate className="space-y-4">
              <div className="space-y-1.5">
                <Label htmlFor="login-email">Email</Label>
                <Input
                  id="login-email"
                  type="email"
                  placeholder="teacher@mesophia.eu"
                  {...loginForm.register('email')}
                  aria-invalid={!!loginForm.formState.errors.email}
                />
                <FieldError message={loginForm.formState.errors.email?.message} />
              </div>

              <div className="space-y-1.5">
                <Label htmlFor="login-password">Password</Label>
                <div className="relative">
                  <Input
                    id="login-password"
                    type={showLoginPassword ? 'text' : 'password'}
                    placeholder="••••••••"
                    className="pr-10"
                    {...loginForm.register('password')}
                    aria-invalid={!!loginForm.formState.errors.password}
                  />
                  <button
                    type="button"
                    onClick={() => setShowLoginPassword((prev) => !prev)}
                    aria-label={showLoginPassword ? 'Hide password' : 'Show password'}
                    className="absolute right-2.5 top-1/2 -translate-y-1/2 rounded-lg p-1 text-[#5C6660] hover:bg-[#ECE6D9] hover:text-[#0F3D2E] transition-colors focus:outline-none"
                  >
                    {showLoginPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                  </button>
                </div>
                <FieldError message={loginForm.formState.errors.password?.message} />
              </div>

              <Button type="submit" className="w-full h-11" disabled={loginForm.formState.isSubmitting}>
                {loginForm.formState.isSubmitting ? (
                  <>
                    <Loader2 className="h-4 w-4 animate-spin" />
                    Signing in...
                  </>
                ) : (
                  <>
                    Sign In
                    <ArrowRight className="h-4 w-4" />
                  </>
                )}
              </Button>

              <p className="text-center text-[11px] text-[#5C6660] pt-0.5">
                Teacher accounts are created by your school administrator.
              </p>
            </form>

            <div className="mt-5 space-y-3">
              {/*
              <div className="relative flex items-center py-1">
                <div className="flex-grow border-t border-[#DDD5C5]" />
                <span className="mx-3 shrink text-[11px] font-medium uppercase tracking-wider text-[#5C6660]">
                  or
                </span>
                <div className="flex-grow border-t border-[#DDD5C5]" />
              </div>

              <button
                type="button"
                onClick={handleGoogleContinue}
                disabled={googleLoading}
                className="flex w-full items-center justify-center gap-2.5 rounded-xl border border-[#DDD5C5] bg-[#FBF9F5] px-4 py-2.5 text-sm font-medium text-[#1C2420] shadow-sm hover:bg-[#ECE6D9]/70 transition-colors disabled:opacity-60"
              >
                {googleLoading ? (
                  <Loader2 className="h-4 w-4 animate-spin text-[#0F3D2E]" />
                ) : (
                  <svg className="h-4 w-4 shrink-0" viewBox="0 0 24 24" aria-hidden="true">
                    <path
                      fill="#4285F4"
                      d="M23.745 12.27c0-.7-.06-1.4-.19-2.07H12v4.51h6.6c-.29 1.52-1.14 2.82-2.4 3.68v3.05h3.88c2.27-2.09 3.665-5.17 3.665-9.17Z"
                    />
                    <path
                      fill="#34A853"
                      d="M12 24c3.24 0 5.95-1.08 7.93-2.91l-3.88-3.05c-1.08.72-2.45 1.16-4.05 1.16-3.12 0-5.77-2.11-6.72-4.96H1.29v3.14C3.26 21.3 7.31 24 12 24Z"
                    />
                    <path
                      fill="#FBBC05"
                      d="M5.28 14.24c-.24-.72-.38-1.49-.38-2.24s.14-1.52.38-2.24V6.62H1.29C.47 8.24 0 10.06 0 12s.47 3.76 1.29 5.38l3.99-3.14Z"
                    />
                    <path
                      fill="#EA4335"
                      d="M12 4.75c1.77 0 3.35.61 4.6 1.8l3.42-3.42C17.95 1.19 15.24 0 12 0 7.31 0 3.26 2.7 1.29 6.62l3.99 3.14c.95-2.85 3.6-4.96 6.72-4.96Z"
                    />
                  </svg>
                )}
                {googleLoading ? 'Connecting to Google...' : 'Continue with Google'}
              </button>
              */}

              <Link
                href="/student-join"
                className="flex w-full items-center justify-center gap-2 rounded-xl border border-[#DDD5C5] bg-[#F7F4EE] px-4 py-2.5 text-sm font-medium text-[#1C2420] hover:bg-[#ECE6D9]/70 transition-colors"
              >
                <ShieldCheck className="h-4 w-4 text-[#0F3D2E]" />
                I&apos;m a Student (Join with Class Code)
              </Link>

              {/*
              <button
                type="button"
                onClick={handleSeedDemo}
                disabled={seeding}
                className="flex w-full items-center justify-center gap-1.5 text-xs text-[#5C6660] hover:text-[#0F3D2E] py-1 transition-colors disabled:opacity-50"
              >
                {seeding ? (
                  <Loader2 className="h-3.5 w-3.5 animate-spin" />
                ) : (
                  <Sparkles className="h-3.5 w-3.5 text-[#C89D3C]" />
                )}
                {seeding ? 'Loading demo classroom...' : 'Load Demo Classroom (BIO-10A)'}
              </button>
              */}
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

export default function LoginPage() {
  return (
    <Suspense fallback={<PageLoader label="Loading sign in..." />}>
      <LoginPageContent />
    </Suspense>
  );
}
