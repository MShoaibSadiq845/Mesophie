'use client';

import React, { useCallback, useEffect, useRef, useState } from 'react';
import axios from 'axios';
import { toast } from 'sonner';
import { GraduationCap, Search, ShieldAlert, ShieldCheck } from 'lucide-react';
import { api } from '@/lib/api';
import { Card } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Input } from '@/components/ui/input';
import { DataLoadingState } from '@/components/ui/data-loading-state';
import { Pagination, type PaginationMeta } from '@/components/ui/pagination';
import { ErrorState } from '@/components/ui/error-state';
import { RestrictUserModal } from '@/components/admin/restrict-modal';
import { formatShortDate } from '@/lib/utils';

export default function AdminStudentsPage() {
  const [students, setStudents] = useState<any[]>([]);
  const [meta, setMeta] = useState<PaginationMeta | null>(null);
  const [page, setPage] = useState(1);
  const [search, setSearch] = useState('');
  const [status, setStatus] = useState<'all' | 'active' | 'restricted'>('all');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(false);

  const [restrictTarget, setRestrictTarget] = useState<any | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [unrestrictingId, setUnrestrictingId] = useState<string | null>(null);

  const abortRef = useRef<AbortController | null>(null);

  const load = useCallback(async () => {
    abortRef.current?.abort();
    const controller = new AbortController();
    abortRef.current = controller;
    setLoading(true);
    setError(false);
    try {
      const res = await api.get('/admin/students', {
        signal: controller.signal,
        params: {
          search: search.trim() || undefined,
          status,
          page,
          limit: 10,
        },
      });
      setStudents(res.data?.data || []);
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
      toast.success(`${restrictTarget.pseudonymId} restricted.`);
      setRestrictTarget(null);
      load();
    } catch (err: any) {
      toast.error(err.response?.data?.message || 'Could not restrict student.');
    } finally {
      setSubmitting(false);
    }
  };

  const handleUnrestrict = async (student: any) => {
    setUnrestrictingId(student.id);
    try {
      await api.patch(`/admin/users/${student.id}/restriction`, {
        isRestricted: false,
      });
      toast.success(`${student.pseudonymId} access restored.`);
      load();
    } catch (err: any) {
      toast.error(err.response?.data?.message || 'Could not unrestrict student.');
    } finally {
      setUnrestrictingId(null);
    }
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-semibold tracking-tight text-[#1C2420]">Students Management</h1>
        <p className="text-sm text-[#5C6660] mt-0.5">
          Pseudonymized student accounts, class codes, writing activity, and access control.
        </p>
      </div>

      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div className="relative w-full sm:max-w-xs">
          <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[#5C6660]" />
          <Input
            value={search}
            onChange={(e) => handleSearchChange(e.target.value)}
            placeholder="Search by pseudonym ID..."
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
        <DataLoadingState message="Loading students..." rows={5} />
      ) : students.length === 0 ? (
        <Card className="p-12 text-center">
          <GraduationCap className="mx-auto h-8 w-8 text-[#5C6660]/50 mb-3" />
          <p className="text-sm font-semibold text-[#1C2420]">No students found</p>
          <p className="text-xs text-[#5C6660] mt-1">Try adjusting your search or filter.</p>
        </Card>
      ) : (
        <>
          {/* Desktop Table */}
          <Card className="hidden md:block overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full text-left text-sm">
                <thead className="border-b border-[#DDD5C5] bg-[#ECE6D9]/55 text-xs font-semibold text-[#5C6660]">
                  <tr>
                    <th className="px-4 py-3">Pseudonym ID</th>
                    <th className="px-4 py-3">Class Code</th>
                    <th className="px-4 py-3">Teacher</th>
                    <th className="px-4 py-3">Sessions / Words</th>
                    <th className="px-4 py-3">Joined</th>
                    <th className="px-4 py-3">Status</th>
                    <th className="px-4 py-3 text-right">Action</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#DDD5C5]/70">
                  {students.map((s) => (
                    <tr key={s.id} className="hover:bg-[#F5F1E8]/60 transition-colors">
                      <td className="px-4 py-3.5">
                        <p className="font-medium text-[#1C2420]">{s.pseudonymId}</p>
                        {s.isRestricted && s.restrictionReason && (
                          <p className="text-[11px] text-red-700 mt-0.5">Reason: {s.restrictionReason}</p>
                        )}
                      </td>
                      <td className="px-4 py-3.5">
                        <Badge variant="outline" className="font-mono">{s.classCode}</Badge>
                        <span className="ml-2 text-xs text-[#5C6660]">{s.className}</span>
                      </td>
                      <td className="px-4 py-3.5 text-xs text-[#5C6660]">
                        <p className="font-medium text-[#1C2420]">{s.teacherName || '—'}</p>
                        {s.teacherEmail && <p className="text-[11px]">{s.teacherEmail}</p>}
                      </td>
                      <td className="px-4 py-3.5 text-xs text-[#1C2420]">
                        {s.sessionsCount} sessions · {s.totalWords} words
                      </td>
                      <td className="px-4 py-3.5 text-xs text-[#5C6660]">{formatShortDate(s.createdAt)}</td>
                      <td className="px-4 py-3.5">
                        {s.isRestricted ? (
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
                        {s.isRestricted ? (
                          <Button
                            size="sm"
                            variant="outline"
                            loading={unrestrictingId === s.id}
                            loadingText="Restoring..."
                            onClick={() => handleUnrestrict(s)}
                          >
                            Unrestrict
                          </Button>
                        ) : (
                          <Button
                            size="sm"
                            variant="destructive"
                            onClick={() =>
                              setRestrictTarget({
                                id: s.id,
                                label: s.pseudonymId,
                                pseudonymId: s.pseudonymId,
                                isRestricted: false,
                              })
                            }
                          >
                            Restrict
                          </Button>
                        )}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </Card>

          {/* Mobile Stacked Cards */}
          <div className="md:hidden space-y-3">
            {students.map((s) => (
              <Card key={s.id} className="p-4 space-y-3">
                <div className="flex items-start justify-between gap-2">
                  <div className="min-w-0">
                    <p className="text-sm font-semibold text-[#1C2420] truncate">{s.pseudonymId}</p>
                    <div className="mt-1 flex flex-wrap items-center gap-2">
                      <Badge variant="outline" className="font-mono text-[10px]">{s.classCode}</Badge>
                      <span className="text-xs text-[#5C6660] truncate">
                        {s.className} {s.teacherName && s.teacherName !== '—' ? `· ${s.teacherName}` : ''}
                      </span>
                    </div>
                  </div>
                  {s.isRestricted ? (
                    <Badge variant="danger" className="gap-1 shrink-0">
                      <ShieldAlert className="h-3 w-3" /> Restricted
                    </Badge>
                  ) : (
                    <Badge variant="default" className="gap-1 shrink-0">
                      <ShieldCheck className="h-3 w-3" /> Active
                    </Badge>
                  )}
                </div>

                {s.isRestricted && s.restrictionReason && (
                  <p className="text-[11px] text-red-700 bg-red-50/70 rounded-lg px-2.5 py-1.5">
                    Reason: {s.restrictionReason}
                  </p>
                )}

                <div className="flex items-center justify-between text-xs text-[#5C6660] border-t border-[#DDD5C5]/70 pt-3">
                  <span>
                    {s.sessionsCount} sessions · {s.totalWords} words
                  </span>
                  {s.isRestricted ? (
                    <Button
                      size="sm"
                      variant="outline"
                      loading={unrestrictingId === s.id}
                      loadingText="Restoring..."
                      onClick={() => handleUnrestrict(s)}
                    >
                      Unrestrict
                    </Button>
                  ) : (
                    <Button
                      size="sm"
                      variant="destructive"
                      onClick={() =>
                        setRestrictTarget({
                          id: s.id,
                          label: s.pseudonymId,
                          pseudonymId: s.pseudonymId,
                          isRestricted: false,
                        })
                      }
                    >
                      Restrict
                    </Button>
                  )}
                </div>
              </Card>
            ))}
          </div>

          <Pagination meta={meta} onPageChange={setPage} loading={loading} />
        </>
      )}

      <RestrictUserModal
        target={restrictTarget}
        onClose={() => setRestrictTarget(null)}
        onConfirm={handleConfirmRestrict}
        loading={submitting}
      />
    </div>
  );
}
