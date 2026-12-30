'use client';

import React, { useCallback, useEffect, useRef, useState } from 'react';
import Link from 'next/link';
import axios from 'axios';
import { toast } from 'sonner';
import { Search, ShieldAlert, ShieldCheck, Users, UserPlus, Eye } from 'lucide-react';
import { api } from '@/lib/api';
import { Card } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Input } from '@/components/ui/input';
import { DataLoadingState } from '@/components/ui/data-loading-state';
import { Pagination, type PaginationMeta } from '@/components/ui/pagination';
import { ErrorState } from '@/components/ui/error-state';
import { RestrictUserModal } from '@/components/admin/restrict-modal';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import { formatShortDate } from '@/lib/utils';

export default function AdminTeachersPage() {
  const [teachers, setTeachers] = useState<any[]>([]);
  const [meta, setMeta] = useState<PaginationMeta | null>(null);
  const [page, setPage] = useState(1);
  const [search, setSearch] = useState('');
  const [status, setStatus] = useState<'all' | 'active' | 'restricted'>('all');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(false);

  const [restrictTarget, setRestrictTarget] = useState<any | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [viewTeacher, setViewTeacher] = useState<any | null>(null);

  const abortRef = useRef<AbortController | null>(null);

  const load = useCallback(async () => {
    abortRef.current?.abort();
    const controller = new AbortController();
    abortRef.current = controller;
    setLoading(true);
    setError(false);
    try {
      const res = await api.get('/admin/teachers-summary', {
        signal: controller.signal,
        params: {
          search: search.trim() || undefined,
          status,
          page,
          limit: 10,
        },
      });
      setTeachers(res.data?.data || []);
      setMeta(res.data?.meta || null);
      setLoading(false);
    } catch (err) {
      if (!axios.isCancel(err)) {
        setError(true);
        setLoading(false);
      }
    }
  }, [search, status, page]);

  useEffect(() => {
    const t = setTimeout(load, 350);
    return () => {
      clearTimeout(t);
      abortRef.current?.abort();
    };
  }, [load]);

  const handleSearchChange = (val: string) => {
    setSearch(val);
    setPage(1);
  };

  const handleStatusChange = (s: 'all' | 'active' | 'restricted') => {
    setStatus(s);
    setPage(1);
  };

  const handleConfirmRestrict = async (reason: string) => {
    if (!restrictTarget) return;
    setSubmitting(true);
    try {
      await api.patch(`/admin/users/${restrictTarget.id}/restriction`, {
        isRestricted: true,
        reason,
      });
      toast.success(`${restrictTarget.name} restricted.`);
      setRestrictTarget(null);
      load();
    } catch (err: any) {
      toast.error(err.response?.data?.message || 'Could not restrict teacher.');
    } finally {
      setSubmitting(false);
    }
  };

  const handleUnrestrict = async (teacher: any) => {
    try {
      await api.patch(`/admin/users/${teacher.id}/restriction`, {
        isRestricted: false,
      });
      toast.success(`${teacher.name} access restored.`);
      load();
    } catch (err: any) {
      toast.error(err.response?.data?.message || 'Could not unrestrict teacher.');
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight text-[#1C2420]">Teachers Management</h1>
          <p className="text-sm text-[#5C6660] mt-0.5">
            Verify active classes, exact student counts per teacher, and manage access restrictions.
          </p>
        </div>
        <Button asChild size="sm" className="w-fit">
          <Link href="/admin/add-teacher">
            <UserPlus className="h-4 w-4" />
            + Add Teacher
          </Link>
        </Button>
      </div>

      {/* Filters */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div className="relative w-full sm:max-w-xs">
          <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[#5C6660]" />
          <Input
            value={search}
            onChange={(e) => handleSearchChange(e.target.value)}
            placeholder="Search by name or email..."
            className="pl-9"
          />
        </div>

        <div className="inline-flex rounded-xl bg-[#ECE6D9] p-1 w-fit">
          {(['all', 'active', 'restricted'] as const).map((s) => (
            <button
              key={s}
              type="button"
              onClick={() => handleStatusChange(s)}
              className={`rounded-lg px-3 py-1.5 text-xs font-medium capitalize transition-all focus:outline-none ${
                status === s
                  ? 'bg-[#FBF9F5] text-[#0F3D2E] border border-[#C89D3C]/45 shadow-sm'
                  : 'text-[#5C6660] border border-transparent hover:text-[#1C2420]'
              }`}
            >
              {s}
            </button>
          ))}
        </div>
      </div>

      {error ? (
        <ErrorState onRetry={load} />
      ) : loading ? (
        <DataLoadingState message="Loading teachers..." rows={5} />
      ) : teachers.length === 0 ? (
        <Card className="p-12 text-center">
          <Users className="mx-auto h-8 w-8 text-[#5C6660]/50 mb-3" />
          <p className="text-sm font-semibold text-[#1C2420]">No teachers found</p>
          <p className="text-xs text-[#5C6660] mt-1">Try adjusting your search or filter.</p>
        </Card>
      ) : (
        <>
          {/* Desktop Table (md+) */}
          <Card className="hidden md:block overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full text-left text-sm">
                <thead className="border-b border-[#DDD5C5] bg-[#ECE6D9]/55 text-xs font-semibold text-[#5C6660]">
                  <tr>
                    <th className="px-4 py-3">Teacher</th>
                    <th className="px-4 py-3">Active Classes</th>
                    <th className="px-4 py-3">Total Students</th>
                    <th className="px-4 py-3">Joined</th>
                    <th className="px-4 py-3">Status</th>
                    <th className="px-4 py-3 text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#DDD5C5]/70">
                  {teachers.map((t) => (
                    <tr key={t.id} className="hover:bg-[#F5F1E8]/60 transition-colors">
                      <td className="px-4 py-3.5">
                        <p className="font-medium text-[#1C2420]">{t.name}</p>
                        <p className="text-xs text-[#5C6660]">{t.email}</p>
                        {t.isRestricted && t.restrictionReason && (
                          <p className="text-[11px] text-red-700 mt-0.5">Reason: {t.restrictionReason}</p>
                        )}
                      </td>
                      <td className="px-4 py-3.5 text-[#1C2420] font-medium">
                        {t.classCount ?? t.classroomCount ?? 0}
                      </td>
                      <td className="px-4 py-3.5">
                        <Badge variant="gold" className="font-semibold">
                          {t.studentCount ?? 0} students
                        </Badge>
                      </td>
                      <td className="px-4 py-3.5 text-xs text-[#5C6660]">{formatShortDate(t.createdAt)}</td>
                      <td className="px-4 py-3.5">
                        {t.isRestricted ? (
                          <Badge variant="danger" className="gap-1">
                            <ShieldAlert className="h-3 w-3" /> Restricted
                          </Badge>
                        ) : (
                          <Badge variant="default" className="gap-1">
                            <ShieldCheck className="h-3 w-3" /> Active
                          </Badge>
                        )}
                      </td>
                      <td className="px-4 py-3.5 text-right">
                        <div className="inline-flex items-center gap-2">
                          <Button size="sm" variant="outline" onClick={() => setViewTeacher(t)}>
                            <Eye className="h-3.5 w-3.5" />
                            View Students
                          </Button>
                          {t.isRestricted ? (
                            <Button size="sm" variant="outline" onClick={() => handleUnrestrict(t)}>
                              Unrestrict
                            </Button>
                          ) : (
                            <Button
                              size="sm"
                              variant="destructive"
                              onClick={() =>
                                setRestrictTarget({ id: t.id, label: t.name, isRestricted: false })
                              }
                            >
                              Restrict
                            </Button>
                          )}
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </Card>

          {/* Mobile Stacked Cards (< md) */}
          <div className="md:hidden space-y-3">
            {teachers.map((t) => (
              <Card key={t.id} className="p-4 space-y-3">
                <div className="flex items-start justify-between gap-2">
                  <div className="min-w-0">
                    <p className="text-sm font-semibold text-[#1C2420] truncate">{t.name}</p>
                    <p className="text-xs text-[#5C6660] truncate">{t.email}</p>
                  </div>
                  {t.isRestricted ? (
                    <Badge variant="danger" className="gap-1 shrink-0">
                      <ShieldAlert className="h-3 w-3" /> Restricted
                    </Badge>
                  ) : (
                    <Badge variant="default" className="gap-1 shrink-0">
                      <ShieldCheck className="h-3 w-3" /> Active
                    </Badge>
                  )}
                </div>

                <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-[#5C6660] border-t border-[#DDD5C5]/70 pt-3">
                  <span>
                    {t.classCount ?? 0} classes · <strong className="text-[#0F3D2E]">{t.studentCount ?? 0} students</strong>
                  </span>
                  <div className="flex items-center gap-2">
                    <Button size="sm" variant="outline" onClick={() => setViewTeacher(t)}>
                      View Students
                    </Button>
                    {t.isRestricted ? (
                      <Button size="sm" variant="outline" onClick={() => handleUnrestrict(t)}>
                        Unrestrict
                      </Button>
                    ) : (
                      <Button
                        size="sm"
                        variant="destructive"
                        onClick={() =>
                          setRestrictTarget({ id: t.id, label: t.name, isRestricted: false })
                        }
                      >
                        Restrict
                      </Button>
                    )}
                  </div>
                </div>
              </Card>
            ))}
          </div>

          <Pagination meta={meta} onPageChange={setPage} loading={loading} />
        </>
      )}

      {/* View Students Breakdown Modal */}
      <Dialog open={!!viewTeacher} onOpenChange={(o) => !o && setViewTeacher(null)}>
        <DialogContent className="max-w-2xl max-h-[85vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle>
              Students Linked to {viewTeacher?.name}
            </DialogTitle>
            <DialogDescription>
              {viewTeacher?.classCount ?? 0} active classes · {viewTeacher?.studentCount ?? 0} total pseudonymized students
            </DialogDescription>
          </DialogHeader>

          {viewTeacher?.classBreakdown?.length > 0 && (
            <div className="flex flex-wrap gap-2 py-1">
              {viewTeacher.classBreakdown.map((c: any) => (
                <span
                  key={c.id}
                  className="inline-flex items-center gap-1.5 rounded-full border border-[#C89D3C]/45 bg-[#F5F1E8] px-3 py-1 text-xs font-medium text-[#0F3D2E]"
                >
                  <span className="font-mono font-semibold">{c.classCode}</span>
                  <span>({c.studentCount} students)</span>
                </span>
              ))}
            </div>
          )}

          {(viewTeacher?.students?.length || 0) === 0 ? (
            <div className="rounded-2xl border border-[#DDD5C5] bg-[#F5F1E8] p-8 text-center text-xs text-[#5C6660]">
              No students are currently linked to this teacher.
            </div>
          ) : (
            <div className="rounded-2xl border border-[#DDD5C5] overflow-hidden">
              <table className="w-full text-left text-xs">
                <thead className="border-b border-[#DDD5C5] bg-[#ECE6D9]/55 text-[#5C6660]">
                  <tr>
                    <th className="px-3.5 py-2.5">Pseudonym ID</th>
                    <th className="px-3.5 py-2.5">Class Code</th>
                    <th className="px-3.5 py-2.5">Joined Date</th>
                    <th className="px-3.5 py-2.5">Status</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#DDD5C5]/60">
                  {viewTeacher.students.map((s: any) => (
                    <tr key={s.id}>
                      <td className="px-3.5 py-2.5 font-medium text-[#1C2420]">{s.pseudonymId}</td>
                      <td className="px-3.5 py-2.5">
                        <Badge variant="outline" className="font-mono text-[10px]">{s.classCode}</Badge>
                      </td>
                      <td className="px-3.5 py-2.5 text-[#5C6660]">{formatShortDate(s.joinedAt)}</td>
                      <td className="px-3.5 py-2.5">
                        <Badge variant={s.status === 'inactive' ? 'danger' : 'default'} className="text-[10px]">
                          {s.status === 'inactive' ? 'Inactive' : 'Active'}
                        </Badge>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </DialogContent>
      </Dialog>

      <RestrictUserModal
        target={restrictTarget}
        onClose={() => setRestrictTarget(null)}
        onConfirm={handleConfirmRestrict}
        loading={submitting}
      />
    </div>
  );
}
