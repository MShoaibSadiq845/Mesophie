'use client';

import React, { useCallback, useEffect, useRef, useState } from 'react';
import { useParams, useRouter } from 'next/navigation';
import axios from 'axios';
import { toast } from 'sonner';
import {
  ArrowLeft,
  Copy,
  Check,
  UserPlus,
  Trash2,
  Search,
  ShieldCheck,
  Users,
  Loader2,
} from 'lucide-react';
import { api } from '@/lib/api';
import { useAuthStore } from '@/store/auth-store';
import { Card } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Badge } from '@/components/ui/badge';
import { DataLoadingState } from '@/components/ui/data-loading-state';
import { Pagination, type PaginationMeta } from '@/components/ui/pagination';
import { ErrorState } from '@/components/ui/error-state';
import { ConfirmDialog } from '@/components/ui/confirm-dialog';
import { formatShortDate } from '@/lib/utils';

export default function ClassroomDetailPage() {
  const { id } = useParams<{ id: string }>();
  const router = useRouter();
  const { user } = useAuthStore();
  const isTeacher = user?.role === 'teacher' || user?.role === 'admin';

  const [classroom, setClassroom] = useState<any>(null);
  const [students, setStudents] = useState<any[]>([]);
  const [meta, setMeta] = useState<PaginationMeta | null>(null);
  const [page, setPage] = useState(1);
  const [search, setSearch] = useState('');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(false);

  const [pseudonymInput, setPseudonymInput] = useState('');
  const [adding, setAdding] = useState(false);
  const [copied, setCopied] = useState(false);
  const [deleteTarget, setDeleteTarget] = useState<any | null>(null);

  const abortRef = useRef<AbortController | null>(null);

  const loadClassroomAndStudents = useCallback(async () => {
    abortRef.current?.abort();
    const controller = new AbortController();
    abortRef.current = controller;
    setLoading(true);
    setError(false);
    try {
      const [clsRes, stuRes] = await Promise.all([
        api.get(`/classrooms/${id}`, { signal: controller.signal }),
        api.get(`/classrooms/${id}/students`, {
          signal: controller.signal,
          params: { search: search.trim() || undefined, page, limit: 10 },
        }),
      ]);
      setClassroom(clsRes.data);
      setStudents(stuRes.data?.data || []);
      setMeta(stuRes.data?.meta || null);
      setLoading(false);
    } catch (err) {
      if (!axios.isCancel(err)) {
        setError(true);
        setLoading(false);
      }
    }
  }, [id, search, page]);

  useEffect(() => {
    const t = setTimeout(loadClassroomAndStudents, 250);
    return () => {
      clearTimeout(t);
      abortRef.current?.abort();
    };
  }, [loadClassroomAndStudents]);

  const handleCopyCode = () => {
    if (!classroom?.joinCode) return;
    navigator.clipboard.writeText(classroom.joinCode);
    setCopied(true);
    toast.success(`Copied class code ${classroom.joinCode}`);
    setTimeout(() => setCopied(false), 1500);
  };

  const handleAddStudent = async (e: React.FormEvent) => {
    e.preventDefault();
    const clean = pseudonymInput.trim();
    if (!clean) {
      toast.error('Please enter a Pseudonym ID (e.g., Student_04).');
      return;
    }
    if (!/^[A-Za-z0-9_-]{2,40}$/.test(clean)) {
      toast.error('Pseudonym ID must be 2–40 letters, numbers, _ or -.');
      return;
    }
    setAdding(true);
    try {
      await api.post(`/classrooms/${id}/students`, { pseudonymId: clean });
      toast.success(`Student "${clean}" added to ${classroom?.joinCode}!`);
      setPseudonymInput('');
      setPage(1);
      loadClassroomAndStudents();
    } catch (err: any) {
      toast.error(err.response?.data?.message || 'Could not add student.');
    } finally {
      setAdding(false);
    }
  };

  const handleBulkAdd = async (count: number) => {
    setAdding(true);
    try {
      await api.post(`/classrooms/${id}/students`, { count });
      toast.success(`Generated ${count} pseudonymized students.`);
      setPage(1);
      loadClassroomAndStudents();
    } catch (err: any) {
      toast.error(err.response?.data?.message || 'Could not generate students.');
    } finally {
      setAdding(false);
    }
  };

  const handleRemoveStudent = async () => {
    if (!deleteTarget) return;
    try {
      await api.delete(`/classrooms/${id}/students/${deleteTarget.id}`);
      toast.success(`Removed "${deleteTarget.pseudonymId}".`);
      setDeleteTarget(null);
      loadClassroomAndStudents();
    } catch (err: any) {
      toast.error(err.response?.data?.message || 'Could not remove student.');
    }
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div className="flex items-center gap-3">
          <Button variant="ghost" size="icon" onClick={() => router.push('/classrooms')}>
            <ArrowLeft className="h-4 w-4" />
          </Button>
          <div>
            <div className="flex flex-wrap items-center gap-2">
              <h1 className="text-2xl font-semibold tracking-tight text-[#1C2420]">
                {classroom?.name || 'Classroom Details'}
              </h1>
              {classroom?.gradeLevel && <Badge variant="outline">{classroom.gradeLevel}</Badge>}
            </div>
            <p className="text-xs sm:text-sm text-[#5C6660] mt-0.5">
              Students added here are linked exclusively to your account and this classroom.
            </p>
          </div>
        </div>

        {classroom?.joinCode && (
          <button
            type="button"
            onClick={handleCopyCode}
            className="inline-flex items-center gap-2 rounded-xl border border-[#C89D3C]/50 bg-[#FBF9F5] px-4 py-2 text-sm font-mono font-semibold text-[#0F3D2E] shadow-sm hover:bg-[#ECE6D9]/70 transition-colors w-fit"
          >
            Class Code: {classroom.joinCode}
            {copied ? <Check className="h-4 w-4 text-[#0F3D2E]" /> : <Copy className="h-4 w-4 text-[#5C6660]" />}
          </button>
        )}
      </div>

      {/* Add Student Form (Teacher only) */}
      {isTeacher && (
        <Card className="p-5 space-y-4 border-[#C89D3C]/40">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <h2 className="text-sm font-semibold text-[#0F3D2E] inline-flex items-center gap-2">
                <UserPlus className="h-4 w-4 text-[#C89D3C]" />
                Add Student to Class
              </h2>
              <p className="text-xs text-[#5C6660] mt-0.5">
                Assign a pseudonym ID (zero email or real name required). Students log in with Class Code + Pseudonym ID.
              </p>
            </div>
            <Button
              type="button"
              size="sm"
              variant="outline"
              disabled={adding}
              onClick={() => handleBulkAdd(5)}
            >
              + Quick Generate 5 IDs
            </Button>
          </div>

          <form onSubmit={handleAddStudent} className="flex flex-col sm:flex-row gap-3 items-end">
            <div className="flex-1 w-full space-y-1.5">
              <Label htmlFor="new-pseudonym">Pseudonym ID</Label>
              <Input
                id="new-pseudonym"
                value={pseudonymInput}
                onChange={(e) => setPseudonymInput(e.target.value)}
                placeholder="e.g., Student_04"
              />
            </div>
            <Button type="submit" disabled={adding} className="w-full sm:w-auto">
              {adding ? (
                <>
                  <Loader2 className="h-4 w-4 animate-spin" />
                  Adding...
                </>
              ) : (
                <>
                  <UserPlus className="h-4 w-4" />
                  Add Student
                </>
              )}
            </Button>
          </form>
        </Card>
      )}

      {/* Search & Enrolled Students */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <h2 className="text-base font-semibold text-[#1C2420] inline-flex items-center gap-2">
          <ShieldCheck className="h-4 w-4 text-[#0F3D2E]" />
          Enrolled Students ({meta?.total ?? students.length})
        </h2>
        <div className="relative w-full sm:w-64">
          <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[#5C6660]" />
          <Input
            value={search}
            onChange={(e) => {
              setSearch(e.target.value);
              setPage(1);
            }}
            placeholder="Search pseudonym ID..."
            className="pl-9"
          />
        </div>
      </div>

      {error ? (
        <ErrorState onRetry={loadClassroomAndStudents} />
      ) : loading ? (
        <DataLoadingState message="Loading enrolled students..." rows={5} />
      ) : students.length === 0 ? (
        <Card className="p-12 text-center">
          <Users className="mx-auto h-8 w-8 text-[#5C6660]/50 mb-3" />
          <p className="text-sm font-semibold text-[#1C2420]">No students enrolled yet</p>
          <p className="text-xs text-[#5C6660] mt-1">
            Use the Add Student form above to enroll your first pseudonymized student.
          </p>
        </Card>
      ) : (
        <>
          <Card className="hidden md:block overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full text-left text-sm">
                <thead className="border-b border-[#DDD5C5] bg-[#ECE6D9]/55 text-xs font-semibold text-[#5C6660]">
                  <tr>
                    <th className="px-4 py-3">Pseudonym ID</th>
                    <th className="px-4 py-3">Class Code</th>
                    <th className="px-4 py-3">Status</th>
                    <th className="px-4 py-3">Added On</th>
                    {isTeacher && <th className="px-4 py-3 text-right">Action</th>}
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#DDD5C5]/70">
                  {students.map((s) => (
                    <tr key={s.id} className="hover:bg-[#F5F1E8]/60">
                      <td className="px-4 py-3.5 font-medium text-[#1C2420]">{s.pseudonymId}</td>
                      <td className="px-4 py-3.5">
                        <Badge variant="outline" className="font-mono">
                          {s.classCode || classroom?.joinCode}
                        </Badge>
                      </td>
                      <td className="px-4 py-3.5">
                        <Badge variant={s.isRestricted ? 'danger' : 'default'}>
                          {s.isRestricted ? 'Restricted' : 'Active'}
                        </Badge>
                      </td>
                      <td className="px-4 py-3.5 text-xs text-[#5C6660]">
                        {formatShortDate(s.createdAt)}
                      </td>
                      {isTeacher && (
                        <td className="px-4 py-3.5 text-right">
                          <Button
                            size="sm"
                            variant="ghost"
                            onClick={() => setDeleteTarget(s)}
                            title="Remove student"
                          >
                            <Trash2 className="h-4 w-4 text-[#5C6660] hover:text-red-700" />
                          </Button>
                        </td>
                      )}
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </Card>

          {/* Mobile Stacked Cards */}
          <div className="md:hidden space-y-3">
            {students.map((s) => (
              <Card key={s.id} className="p-4 flex items-center justify-between gap-3">
                <div>
                  <p className="text-sm font-semibold text-[#1C2420]">{s.pseudonymId}</p>
                  <p className="text-xs text-[#5C6660] mt-0.5">
                    Code: {s.classCode || classroom?.joinCode} · {formatShortDate(s.createdAt)}
                  </p>
                </div>
                {isTeacher && (
                  <Button size="icon" variant="ghost" onClick={() => setDeleteTarget(s)}>
                    <Trash2 className="h-4 w-4 text-red-700" />
                  </Button>
                )}
              </Card>
            ))}
          </div>

          <Pagination meta={meta} onPageChange={setPage} loading={loading} />
        </>
      )}

      <ConfirmDialog
        open={!!deleteTarget}
        onOpenChange={(o) => !o && setDeleteTarget(null)}
        title={`Remove "${deleteTarget?.pseudonymId}"?`}
        description="This student will no longer be able to log into this classroom."
        confirmLabel="Remove Student"
        onConfirm={handleRemoveStudent}
      />
    </div>
  );
}
