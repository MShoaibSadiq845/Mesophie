'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { toast } from 'sonner';
import {
  UserPlus,
  ArrowRight,
  ArrowLeft,
  Eye,
  EyeOff,
  Wand2,
  Loader2,
  ShieldCheck,
  Users,
  CheckCircle2,
} from 'lucide-react';
import { api } from '@/lib/api';
import { Card } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { FieldError } from '@/components/ui/field-error';

const addTeacherSchema = z.object({
  fullName: z
    .string()
    .trim()
    .min(2, 'Full name must be at least 2 characters.')
    .max(80, 'Full name must be under 80 characters.'),
  email: z
    .string()
    .trim()
    .min(1, 'Email is required.')
    .email('Please enter a valid email address.'),
  password: z
    .string()
    .min(6, 'Password must be at least 6 characters.')
    .max(100, 'Password is too long.'),
});

type AddTeacherValues = z.infer<typeof addTeacherSchema>;

function generateStrongPassword(): string {
  const chars = 'ABCDEFGHJKLMNPQRSTUVWXYZabcdefghijkmnopqrstuvwxyz23456789!@#$%';
  let out = '';
  for (let i = 0; i < 12; i++) {
    out += chars.charAt(Math.floor(Math.random() * chars.length));
  }
  return out;
}

export default function AdminAddTeacherPage() {
  const router = useRouter();
  const [showPassword, setShowPassword] = useState(false);
  const [serverError, setServerError] = useState('');
  const [createdTeacher, setCreatedTeacher] = useState<{ name: string; email: string } | null>(null);

  const form = useForm<AddTeacherValues>({
    resolver: zodResolver(addTeacherSchema),
    mode: 'onTouched',
    defaultValues: { fullName: '', email: '', password: '' },
  });

  const handleGenerate = () => {
    const pwd = generateStrongPassword();
    form.setValue('password', pwd, { shouldValidate: true, shouldTouch: true });
    setShowPassword(true);
  };

  const onSubmit = async (values: AddTeacherValues) => {
    setServerError('');
    try {
      const { data } = await api.post('/admin/teachers', {
        fullName: values.fullName.trim(),
        email: values.email.trim().toLowerCase(),
        password: values.password,
      });
      toast.success('Teacher account created!');
      setCreatedTeacher({ name: data.name, email: data.email });
      form.reset({ fullName: '', email: '', password: '' });
    } catch (err: any) {
      const msg = err.response?.data?.message || 'Could not create teacher account.';
      setServerError(msg);
      toast.error(msg);
    }
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <Link
            href="/admin/teachers"
            className="inline-flex items-center gap-1.5 text-xs font-medium text-[#5C6660] hover:text-[#0F3D2E] transition-colors mb-2"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            Back to Teachers
          </Link>
          <h1 className="text-2xl font-semibold tracking-tight text-[#1C2420]">
            Add New Teacher
          </h1>
          <p className="text-sm text-[#5C6660] mt-0.5">
            Create a teacher account. Only admins can provision teacher access.
          </p>
        </div>

        <Button variant="outline" size="sm" onClick={() => router.push('/admin/teachers')}>
          <Users className="h-3.5 w-3.5" />
          View All Teachers
        </Button>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Main Form Card */}
        <Card className="lg:col-span-7 p-6 sm:p-8 space-y-6">
          <div className="flex items-center gap-3 pb-4 border-b border-[#DDD5C5]">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#0F3D2E] text-[#FBF9F5]">
              <UserPlus className="h-5 w-5" />
            </div>
            <div>
              <h2 className="text-base font-semibold text-[#0F3D2E]">Teacher Credentials</h2>
              <p className="text-xs text-[#5C6660]">
                Password is securely hashed with bcrypt before saving to MongoDB.
              </p>
            </div>
          </div>

          <form onSubmit={form.handleSubmit(onSubmit)} noValidate className="space-y-4">
            <div className="space-y-1.5">
              <Label htmlFor="teacher-fullName">Full Name</Label>
              <Input
                id="teacher-fullName"
                placeholder="e.g., Dr. Clara Weber"
                {...form.register('fullName')}
                aria-invalid={!!form.formState.errors.fullName}
              />
              <FieldError message={form.formState.errors.fullName?.message} />
            </div>

            <div className="space-y-1.5">
              <Label htmlFor="teacher-email">Email</Label>
              <Input
                id="teacher-email"
                type="email"
                placeholder="e.g., teacher@mesophia.eu"
                {...form.register('email')}
                aria-invalid={!!form.formState.errors.email}
              />
              <FieldError message={form.formState.errors.email?.message} />
            </div>

            <div className="space-y-1.5">
              <div className="flex items-center justify-between">
                <Label htmlFor="teacher-password">Password</Label>
                <button
                  type="button"
                  onClick={handleGenerate}
                  className="inline-flex items-center gap-1 text-[11px] font-semibold text-[#0F3D2E] hover:text-[#C89D3C] transition-colors"
                >
                  <Wand2 className="h-3 w-3" />
                  Generate
                </button>
              </div>
              <div className="relative">
                <Input
                  id="teacher-password"
                  type={showPassword ? 'text' : 'password'}
                  placeholder="Minimum 6 characters"
                  className="pr-10"
                  {...form.register('password')}
                  aria-invalid={!!form.formState.errors.password}
                />
                <button
                  type="button"
                  onClick={() => setShowPassword((prev) => !prev)}
                  aria-label={showPassword ? 'Hide password' : 'Show password'}
                  className="absolute right-2.5 top-1/2 -translate-y-1/2 rounded-lg p-1 text-[#5C6660] hover:bg-[#ECE6D9] hover:text-[#0F3D2E] transition-colors focus:outline-none"
                >
                  {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                </button>
              </div>
              <FieldError message={form.formState.errors.password?.message} />
            </div>

            {serverError && (
              <div className="rounded-xl border border-red-200 bg-red-50 px-3.5 py-2.5 text-xs font-medium text-red-700">
                {serverError}
              </div>
            )}

            <Button
              type="submit"
              className="w-full h-11 mt-2"
              disabled={form.formState.isSubmitting}
            >
              {form.formState.isSubmitting ? (
                <>
                  <Loader2 className="h-4 w-4 animate-spin" />
                  Creating teacher...
                </>
              ) : (
                <>
                  Create Teacher Account
                  <ArrowRight className="h-4 w-4" />
                </>
              )}
            </Button>
          </form>

          {createdTeacher && (
            <div className="rounded-2xl border border-[#0F3D2E]/25 bg-[#F2F7F4] p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div className="flex items-start gap-2.5">
                <CheckCircle2 className="h-5 w-5 text-[#0F3D2E] shrink-0 mt-0.5" />
                <div className="text-xs">
                  <p className="font-semibold text-[#0F3D2E]">
                    {createdTeacher.name} is ready to sign in
                  </p>
                  <p className="text-[#5C6660] mt-0.5">{createdTeacher.email}</p>
                </div>
              </div>
              <Button size="sm" variant="outline" onClick={() => router.push('/admin/teachers')}>
                View All Teachers
              </Button>
            </div>
          )}
        </Card>

        {/* Right Summary / Security Notes Panel */}
        <Card className="lg:col-span-5 p-6 space-y-4 bg-[#F5F1E8]/80 border-[#C89D3C]/35">
          <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-[#C89D3C]">
            <ShieldCheck className="h-4 w-4" />
            Admin Provisioning Policy
          </div>
          <h3 className="text-base font-semibold text-[#0F3D2E]">
            Controlled Teacher Onboarding
          </h3>
          <ul className="space-y-3 text-xs leading-relaxed text-[#5C6660]">
            <li className="flex items-start gap-2">
              <span className="mt-1.5 h-1.5 w-1.5 rounded-full bg-[#0F3D2E] shrink-0" />
              Public self-registration is disabled. Only administrators can create new teacher accounts.
            </li>
            <li className="flex items-start gap-2">
              <span className="mt-1.5 h-1.5 w-1.5 rounded-full bg-[#0F3D2E] shrink-0" />
              Teachers can sign in with their email &amp; password, or via Google Sign-In if their email matches.
            </li>
            <li className="flex items-start gap-2">
              <span className="mt-1.5 h-1.5 w-1.5 rounded-full bg-[#0F3D2E] shrink-0" />
              You can restrict or restore any teacher&apos;s access anytime from the Teachers Management table.
            </li>
          </ul>
        </Card>
      </div>
    </div>
  );
}
