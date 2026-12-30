'use client';

import React, { useCallback, useEffect, useState } from 'react';
import { Search, FolderKanban, FileText, PenTool, Sparkles } from 'lucide-react';
import { api } from '@/lib/api';
import { Card } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Input } from '@/components/ui/input';
import { DataLoadingState } from '@/components/ui/data-loading-state';
import { Pagination, type PaginationMeta } from '@/components/ui/pagination';
import { ErrorState } from '@/components/ui/error-state';
import { formatShortDate, formatTimeAgo } from '@/lib/utils';

export default function AdminDataPage() {
  const [classrooms, setClassrooms] = useState<any[]>([]);
  const [meta, setMeta] = useState<PaginationMeta | null>(null);
  const [page, setPage] = useState(1);
  const [data, setData] = useState<any>(null);
  const [search, setSearch] = useState('');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(false);

  const load = useCallback(async () => {
    setLoading(true);
    setError(false);
    try {
      const [clsRes, dataRes] = await Promise.all([
        api.get('/admin/classrooms', {
          params: { search: search.trim() || undefined, page, limit: 10 },
        }),
        api.get('/admin/data', {
          params: { search: search.trim() || undefined },
        }),
      ]);
      setClassrooms(clsRes.data?.data || []);
      setMeta(clsRes.data?.meta || null);
      setData(dataRes.data);
    } catch {
      setError(true);
    } finally {
      setLoading(false);
    }
  }, [search, page]);

  useEffect(() => {
    const t = setTimeout(load, 200);
    return () => clearTimeout(t);
  }, [load]);

  const handleSearchChange = (val: string) => {
    setSearch(val);
    setPage(1);
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight text-[#1C2420]">
            Classrooms &amp; Assignments
          </h1>
          <p className="text-sm text-[#5C6660] mt-0.5">
            Live database explorer across classrooms, essay prompts, writing sessions, and AI hints.
          </p>
        </div>

        <div className="relative w-full sm:w-72">
          <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[#5C6660]" />
          <Input
            value={search}
            onChange={(e) => handleSearchChange(e.target.value)}
            placeholder="Search classes or assignments..."
            className="pl-9"
          />
        </div>
      </div>

      {error ? (
        <ErrorState onRetry={load} />
      ) : loading ? (
        <DataLoadingState message="Loading classrooms & assignments..." rows={6} />
      ) : (
        <div className="space-y-6">
          {/* Classrooms (Paginated, 10 per page) */}
          <div className="space-y-3">
            <Card className="hidden md:block overflow-hidden">
              <div className="flex items-center gap-2 border-b border-[#DDD5C5] bg-[#ECE6D9]/55 px-5 py-3.5">
                <FolderKanban className="h-4 w-4 text-[#0F3D2E]" />
                <h2 className="text-sm font-semibold text-[#1C2420]">
                  Classrooms ({meta?.total ?? classrooms.length})
                </h2>
              </div>
              <div className="overflow-x-auto">
                <table className="w-full text-left text-sm">
                  <thead className="border-b border-[#DDD5C5]/70 text-xs text-[#5C6660]">
                    <tr>
                      <th className="px-4 py-2.5">Class Name</th>
                      <th className="px-4 py-2.5">Code</th>
                      <th className="px-4 py-2.5">Teacher</th>
                      <th className="px-4 py-2.5">Students</th>
                      <th className="px-4 py-2.5">Created</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[#DDD5C5]/60">
                    {classrooms.map((c: any) => (
                      <tr key={c.id} className="hover:bg-[#F5F1E8]/50">
                        <td className="px-4 py-3 font-medium text-[#1C2420]">
                          {c.name} <span className="text-xs text-[#5C6660]">({c.gradeLevel})</span>
                        </td>
                        <td className="px-4 py-3">
                          <Badge variant="outline" className="font-mono">{c.joinCode}</Badge>
                        </td>
                        <td className="px-4 py-3 text-xs text-[#5C6660]">{c.teacherName}</td>
                        <td className="px-4 py-3 text-xs text-[#1C2420]">{c.studentCount}</td>
                        <td className="px-4 py-3 text-xs text-[#5C6660]">{formatShortDate(c.createdAt)}</td>
                      </tr>
                    ))}
                    {classrooms.length === 0 && (
                      <tr>
                        <td colSpan={5} className="px-4 py-6 text-center text-xs text-[#5C6660]">
                          No classrooms match this filter.
                        </td>
                      </tr>
                    )}
                  </tbody>
                </table>
              </div>
            </Card>

            {/* Mobile Classrooms Cards */}
            <div className="md:hidden space-y-2.5">
              <p className="text-xs font-semibold uppercase tracking-wider text-[#5C6660] px-1">
                Classrooms ({meta?.total ?? classrooms.length})
              </p>
              {classrooms.length === 0 ? (
                <Card className="p-6 text-center text-xs text-[#5C6660]">No classrooms match this filter.</Card>
              ) : (
                classrooms.map((c: any) => (
                  <Card key={c.id} className="p-4 space-y-2">
                    <div className="flex items-center justify-between gap-2">
                      <p className="text-sm font-semibold text-[#1C2420] truncate">{c.name}</p>
                      <Badge variant="outline" className="font-mono shrink-0">{c.joinCode}</Badge>
                    </div>
                    <p className="text-xs text-[#5C6660]">
                      {c.gradeLevel} · {c.teacherName} · {c.studentCount} students
                    </p>
                  </Card>
                ))
              )}
            </div>

            <Pagination meta={meta} onPageChange={setPage} loading={loading} />
          </div>

          {/* Assignments */}
          <Card className="overflow-hidden">
            <div className="flex items-center gap-2 border-b border-[#DDD5C5] bg-[#ECE6D9]/55 px-5 py-3.5">
              <FileText className="h-4 w-4 text-[#0F3D2E]" />
              <h2 className="text-sm font-semibold text-[#1C2420]">
                Assignments ({data?.assignments?.length || 0})
              </h2>
            </div>
            <div className="overflow-x-auto">
              <table className="w-full text-left text-sm">
                <thead className="border-b border-[#DDD5C5]/70 text-xs text-[#5C6660]">
                  <tr>
                    <th className="px-4 py-2.5">Title</th>
                    <th className="px-4 py-2.5">Class</th>
                    <th className="px-4 py-2.5">Language</th>
                    <th className="px-4 py-2.5">Target Words</th>
                    <th className="px-4 py-2.5">Due Date</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#DDD5C5]/60">
                  {(data?.assignments || []).map((a: any) => (
                    <tr key={a.id} className="hover:bg-[#F5F1E8]/50">
                      <td className="px-4 py-3 font-medium text-[#1C2420]">
                        {a.title}
                        <span className="ml-2 text-xs text-[#5C6660]">· {a.subject}</span>
                      </td>
                      <td className="px-4 py-3 text-xs text-[#5C6660]">{a.className} ({a.joinCode})</td>
                      <td className="px-4 py-3"><Badge variant="secondary">{a.language}</Badge></td>
                      <td className="px-4 py-3 text-xs text-[#1C2420]">{a.targetWordCount}</td>
                      <td className="px-4 py-3 text-xs text-[#5C6660]">{formatShortDate(a.dueDate)}</td>
                    </tr>
                  ))}
                  {(!data?.assignments || data.assignments.length === 0) && (
                    <tr>
                      <td colSpan={5} className="px-4 py-6 text-center text-xs text-[#5C6660]">
                        No assignments match this filter.
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          </Card>

          {/* Recent Writing Sessions & AI Hints */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <Card className="p-5 space-y-3">
              <div className="flex items-center gap-2">
                <PenTool className="h-4 w-4 text-[#0F3D2E]" />
                <h3 className="text-sm font-semibold text-[#1C2420]">Recent Writing Sessions</h3>
              </div>
              <div className="divide-y divide-[#DDD5C5]/60">
                {(data?.recentSessions || []).slice(0, 8).map((s: any) => (
                  <div key={s.id} className="py-2.5 flex items-center justify-between gap-2 text-xs">
                    <div className="min-w-0">
                      <p className="font-medium text-[#1C2420] truncate">{s.assignmentTitle}</p>
                      <p className="text-[#5C6660]">{s.studentLabel} · {s.wordCount} words</p>
                    </div>
                    <Badge variant={s.status === 'submitted' ? 'default' : 'secondary'}>{s.status}</Badge>
                  </div>
                ))}
              </div>
            </Card>

            <Card className="p-5 space-y-3">
              <div className="flex items-center gap-2">
                <Sparkles className="h-4 w-4 text-[#C89D3C]" />
                <h3 className="text-sm font-semibold text-[#1C2420]">Recent AI Hints Log</h3>
              </div>
              <div className="divide-y divide-[#DDD5C5]/60">
                {(data?.recentHints || []).slice(0, 8).map((h: any) => (
                  <div key={h.id} className="py-2.5 flex items-center justify-between gap-2 text-xs">
                    <div className="min-w-0">
                      <p className="font-medium text-[#1C2420] truncate">{h.focusArea}</p>
                      <p className="text-[#5C6660]">{h.studentLabel} · {h.provider}</p>
                    </div>
                    <span className="text-[#5C6660] shrink-0">{formatTimeAgo(h.createdAt)}</span>
                  </div>
                ))}
              </div>
            </Card>
          </div>
        </div>
      )}
    </div>
  );
}
