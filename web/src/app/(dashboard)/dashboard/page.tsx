'use client';

import React, { useCallback, useEffect, useRef, useState } from 'react';
import Link from 'next/link';
import axios from 'axios';
import { toast } from 'sonner';
import {
  Users,
  FileText,
  CheckCircle2,
  Award,
  TrendingUp,
  Clock,
  Plus,
  Search,
  PenTool,
  AlertCircle,
  BookOpen,
  Calendar,
  Camera,
  MapPin,
  Copy,
  Check,
  UserPlus,
  Loader2,
} from 'lucide-react';
import { api } from '@/lib/api';
import { useAuthStore } from '@/store/auth-store';
import { useDataCacheStore } from '@/store/data-cache-store';
import { Card } from '@/components/ui/card';
import { Progress } from '@/components/ui/progress';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import { formatShortDate, formatTimeAgo } from '@/lib/utils';
import { DataLoadingState } from '@/components/ui/data-loading-state';
import { Pagination, type PaginationMeta } from '@/components/ui/pagination';
import { ErrorState } from '@/components/ui/error-state';
import { ProfileModal } from '@/components/profile/profile-modal';

interface DashboardData {
  role: string;
  stats: { label: string; value: string | number; icon: string }[];
  recentAssignments: any[];
  dailyProgress: { category: string; count: number; exampleTip?: string }[];
  recentSessions: any[];
  upcomingDeadlines: any[];
  aiSummaryReport?: string;
}

export default function DashboardPage() {
  const { user } = useAuthStore();
  const isTeacher = user?.role === 'teacher' || user?.role === 'admin';
  const {
    dashboard: dashboardCache,
    setDashboardCache,
    myClasses: cachedMyClasses,
  } = useDataCacheStore();

  const [data, setData] = useState<DashboardData | null>(() => dashboardCache?.data ?? null);
  const [myClasses, setMyClasses] = useState<any[]>(() => cachedMyClasses);
  const [search, setSearch] = useState('');
  const [loading, setLoading] = useState(() => !dashboardCache);
  const [error, setError] = useState(false);
  const [profileOpen, setProfileOpen] = useState(false);
  const [copiedCode, setCopiedCode] = useState(false);

  // Active Students table state (Teacher/Admin)
  const [students, setStudents] = useState<any[]>([]);
  const [stuMeta, setStuMeta] = useState<PaginationMeta | null>(null);
  const [stuPage, setStuPage] = useState(1);
  const [stuSearch, setStuSearch] = useState('');
  const [stuClassFilter, setStuClassFilter] = useState('all');
  const [stuLoading, setStuLoading] = useState(false);
  const stuAbortRef = useRef<AbortController | null>(null);

  // Add Student / Invite modal
  const [addOpen, setAddOpen] = useState(false);
  const [selectedClassId, setSelectedClassId] = useState('');
  const [pseudonymInput, setPseudonymInput] = useState('');
  const [addingStudent, setAddingStudent] = useState(false);

  const loadDashboard = useCallback(() => {
    const hasCache = Boolean(useDataCacheStore.getState().dashboard);
    if (!hasCache) setLoading(true);
    setError(false);
    const reqs: Promise<any>[] = [api.get('/analytics/dashboard')];
    if (isTeacher) {
      reqs.push(api.get('/classes/my-classes'));
    }
    Promise.all(reqs)
      .then(([dashRes, clsRes]) => {
        setData(dashRes.data);
        setDashboardCache(dashRes.data);
        if (clsRes) {
          const list = Array.isArray(clsRes.data) ? clsRes.data : [];
          setMyClasses(list);
          if (list[0] && !selectedClassId) {
            setSelectedClassId(list[0].id);
          }
        }
      })
      .catch(() => {
        if (!hasCache) {
          setData(null);
          setError(true);
        }
      })
      .finally(() => setLoading(false));
  }, [isTeacher, selectedClassId, setDashboardCache]);

  useEffect(() => {
    loadDashboard();
  }, [loadDashboard]);

  const loadTeacherStudents = useCallback(async () => {
    if (!isTeacher || !user?.id) return;
    stuAbortRef.current?.abort();
    const controller = new AbortController();
    stuAbortRef.current = controller;
    setStuLoading(true);
    try {
      const res = await api.get(`/teachers/${user.id}/students`, {
        signal: controller.signal,
        params: {
          search: stuSearch.trim() || undefined,
          classCode: stuClassFilter !== 'all' ? stuClassFilter : undefined,
          page: stuPage,
          limit: 10,
        },
      });
      setStudents(res.data?.data || []);
      setStuMeta(res.data?.meta || null);
      setStuLoading(false);
    } catch (err) {
      if (!axios.isCancel(err)) {
        setStuLoading(false);
      }
    }
  }, [isTeacher, user?.id, stuSearch, stuClassFilter, stuPage]);

  useEffect(() => {
    const t = setTimeout(loadTeacherStudents, 250);
    return () => {
      clearTimeout(t);
      stuAbortRef.current?.abort();
    };
  }, [loadTeacherStudents]);

  const activeClass = myClasses[0];
  const activeClassCode = activeClass?.classCode || activeClass?.joinCode || '';
  const totalStudentsCount = myClasses.reduce((sum, c) => sum + (c.studentCount || 0), 0);

  const handleCopyCode = (code: string) => {
    if (!code) return;
    navigator.clipboard.writeText(code);
    setCopiedCode(true);
    toast.success(`Copied Class Code ${code}`);
    setTimeout(() => setCopiedCode(false), 1500);
  };

  const handleAddStudent = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedClassId) {
      toast.error('Please select a classroom first.');
      return;
    }
    const clean = pseudonymInput.trim();
    if (!/^[A-Za-z0-9_-]{2,40}$/.test(clean)) {
      toast.error('Pseudonym ID must be 2–40 characters (letters, numbers, _ or -).');
      return;
    }
    setAddingStudent(true);
    try {
      await api.post(`/classrooms/${selectedClassId}/students`, { pseudonymId: clean });
      toast.success(`Added ${clean} to class!`);
      setPseudonymInput('');
      setAddOpen(false);
      setStuPage(1);
      window.dispatchEvent(new Event('mesophia:classes-changed'));
      loadDashboard();
      loadTeacherStudents();
    } catch (err: any) {
      toast.error(err.response?.data?.message || 'Could not add student.');
    } finally {
      setAddingStudent(false);
    }
  };

  const renderStatIcon = (icon: string) => {
    const cls = 'h-4 w-4 text-white';
    switch (icon) {
      case 'users':
        return <Users className={cls} strokeWidth={1.75} />;
      case 'check-circle':
        return <CheckCircle2 className={cls} strokeWidth={1.75} />;
      case 'award':
        return <Award className={cls} strokeWidth={1.75} />;
      case 'trending-up':
        return <TrendingUp className={cls} strokeWidth={1.75} />;
      default:
        return <FileText className={cls} strokeWidth={1.75} />;
    }
  };

  const displayName =
    user?.role === 'student'
      ? user.pseudonymId || 'Student'
      : user?.name || user?.email?.split('@')[0] || 'Educator';

  const filteredSessions = (data?.recentSessions || []).filter((s) =>
    `${s.assignmentTitle} ${s.studentLabel || ''} ${s.subject}`
      .toLowerCase()
      .includes(search.toLowerCase()),
  );

  return (
    <div className="space-y-6">
      {/* Top Header Bar */}
      <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
        <div className="flex items-center gap-3.5">
          <button
            type="button"
            onClick={() => setProfileOpen(true)}
            title="Click to edit profile photo, name & address"
            className="group relative flex h-12 w-12 items-center justify-center overflow-hidden rounded-full border-2 border-[#C89D3C]/50 bg-[#0F3D2E] text-sm font-semibold text-[#FBF9F5] shrink-0 transition-transform hover:scale-105 cursor-pointer"
          >
            {user?.avatarUrl ? (
              <img
                src={user.avatarUrl}
                alt={displayName}
                className="h-full w-full object-cover"
              />
            ) : (
              <span>{displayName.slice(0, 1).toUpperCase()}</span>
            )}
            <span className="absolute inset-0 flex items-center justify-center bg-black/45 opacity-0 group-hover:opacity-100 transition-opacity">
              <Camera className="h-4 w-4 text-white" />
            </span>
          </button>
          <div>
            <h1 className="text-xl sm:text-2xl font-semibold tracking-tight text-[#1C2420]">
              Welcome Back {displayName}
            </h1>
            <p className="text-xs sm:text-sm text-[#5C6660]">
              {user?.role === 'student'
                ? 'Here is an overview of your writing studio and progress.'
                : 'Here is an overview of your classrooms, class codes, and linked students.'}
            </p>
            {user?.address && (
              <p className="mt-0.5 inline-flex items-center gap-1 text-[11px] text-[#5C6660]">
                <MapPin className="h-3 w-3 text-[#C89D3C]" />
                {user.address}
              </p>
            )}
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {isTeacher && activeClassCode && (
            <button
              type="button"
              onClick={() => handleCopyCode(activeClassCode)}
              className="inline-flex items-center gap-2 rounded-xl border border-[#C89D3C]/50 bg-[#FBF9F5] px-3 py-2 text-xs font-mono font-semibold text-[#0F3D2E] hover:bg-[#ECE6D9]/70 transition-colors"
            >
              Class Code: {activeClassCode}
              {copiedCode ? <Check className="h-3.5 w-3.5" /> : <Copy className="h-3.5 w-3.5 text-[#5C6660]" />}
            </button>
          )}
          {isTeacher && (
            <Button
              size="sm"
              variant="outline"
              onClick={() => setAddOpen(true)}
              disabled={myClasses.length === 0}
            >
              <UserPlus className="h-3.5 w-3.5" />
              Invite Students
            </Button>
          )}
          {user?.role === 'student' ? (
            <Button asChild size="sm">
              <Link href="/assignments">
                <PenTool className="h-3.5 w-3.5" />
                Start Writing
              </Link>
            </Button>
          ) : (
            <Button asChild size="sm">
              <Link href="/assignments">
                <Plus className="h-3.5 w-3.5" />
                New Assignment
              </Link>
            </Button>
          )}
        </div>
      </div>

      {error && (
        <ErrorState
          title="Could not load dashboard overview"
          description="Check that the Mesophia API server is running and try again."
          onRetry={loadDashboard}
        />
      )}

      {loading ? (
        <DataLoadingState message="Loading your dashboard..." rows={6} />
      ) : (
        <>
          {/* Top 3 Summary Stats Cards */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {(data?.stats || [
              { label: user?.role === 'student' ? 'Active Essays' : 'Total Students', value: 0, icon: 'users' },
              { label: user?.role === 'student' ? 'Completed' : 'Submitted Essays', value: 0, icon: 'check-circle' },
              { label: user?.role === 'student' ? 'Writing Score' : 'Avg. Progress', value: '0%', icon: 'trending-up' },
            ]).map((stat) => {
              const isStudentTotalCard = isTeacher && stat.label === 'Total Students';
              return (
                <Card key={stat.label} className="p-5 flex flex-col justify-between gap-3">
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="text-sm font-medium text-[#5C6660]">{stat.label}</p>
                      <p className="mt-2.5 text-2xl font-semibold tracking-tight text-[#1C2420]">
                        {isStudentTotalCard ? totalStudentsCount : stat.value}
                      </p>
                    </div>
                    <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#0F3D2E] shrink-0">
                      {renderStatIcon(stat.icon)}
                    </div>
                  </div>
                  {isStudentTotalCard && myClasses.length > 0 && (
                    <div className="flex flex-wrap gap-1.5 pt-2 border-t border-[#DDD5C5]/70">
                      {myClasses.map((c) => (
                        <span
                          key={c.id}
                          className="rounded-full border border-[#DDD5C5] bg-[#F5F1E8] px-2 py-0.5 text-[10px] font-medium text-[#0F3D2E]"
                        >
                          <span className="font-mono font-semibold">{c.classCode || c.joinCode}</span>: {c.studentCount || 0}
                        </span>
                      ))}
                    </div>
                  )}
                </Card>
              );
            })}
          </div>

          {/* Active Students Table (Teacher / Admin) */}
          {isTeacher && (
            <div className="space-y-3">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                <div>
                  <h2 className="text-base font-semibold text-[#1C2420]">
                    Active Students ({stuMeta?.total ?? totalStudentsCount})
                  </h2>
                  <p className="text-xs text-[#5C6660]">
                    Students linked to your classrooms via Class Code &amp; Pseudonym ID.
                  </p>
                </div>

                <div className="flex flex-wrap items-center gap-2">
                  <div className="relative flex-1 sm:w-52">
                    <Search className="absolute left-2.5 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-[#5C6660]" />
                    <input
                      value={stuSearch}
                      onChange={(e) => {
                        setStuSearch(e.target.value);
                        setStuPage(1);
                      }}
                      placeholder="Search Pseudonym ID..."
                      className="h-9 w-full rounded-xl border border-[#D8D0C0] bg-[#F7F4EE] pl-8 pr-3 text-xs text-[#1C2420] focus:outline-none focus:border-[#0F3D2E]"
                    />
                  </div>

                  {myClasses.length > 0 && (
                    <select
                      value={stuClassFilter}
                      onChange={(e) => {
                        setStuClassFilter(e.target.value);
                        setStuPage(1);
                      }}
                      className="h-9 rounded-xl border border-[#D8D0C0] bg-[#F7F4EE] px-2.5 text-xs text-[#1C2420] focus:outline-none focus:border-[#0F3D2E]"
                    >
                      <option value="all">All Classes</option>
                      {myClasses.map((c) => (
                        <option key={c.id} value={c.classCode || c.joinCode}>
                          {c.classCode || c.joinCode}
                        </option>
                      ))}
                    </select>
                  )}

                  <Button
                    size="sm"
                    onClick={() => setAddOpen(true)}
                    disabled={myClasses.length === 0}
                  >
                    <Plus className="h-3.5 w-3.5" />
                    Add Student
                  </Button>
                </div>
              </div>

              {stuLoading ? (
                <DataLoadingState message="Loading active students..." rows={4} />
              ) : students.length === 0 ? (
                <Card className="p-8 text-center">
                  <Users className="mx-auto h-7 w-7 text-[#5C6660]/50 mb-2" />
                  <p className="text-sm font-medium text-[#1C2420]">No students linked yet</p>
                  <p className="text-xs text-[#5C6660] mt-1">
                    Share your Class Code ({activeClassCode || 'create a class first'}) or click + Add Student.
                  </p>
                </Card>
              ) : (
                <>
                  <Card className="hidden md:block overflow-hidden">
                    <div className="overflow-x-auto">
                      <table className="w-full text-left text-sm">
                        <thead className="border-b border-[#DDD5C5] bg-[#ECE6D9]/55 text-xs font-semibold text-[#5C6660]">
                          <tr>
                            <th className="px-4 py-3">#</th>
                            <th className="px-4 py-3">Pseudonym ID</th>
                            <th className="px-4 py-3">Class Code</th>
                            <th className="px-4 py-3">Joined Date</th>
                            <th className="px-4 py-3">Status</th>
                          </tr>
                        </thead>
                        <tbody className="divide-y divide-[#DDD5C5]/70">
                          {students.map((s, idx) => (
                            <tr key={s.id} className="hover:bg-[#F5F1E8]/60">
                              <td className="px-4 py-3 text-xs text-[#5C6660]">
                                {(stuPage - 1) * 10 + idx + 1}
                              </td>
                              <td className="px-4 py-3 font-medium text-[#1C2420]">
                                {s.pseudonymId}
                              </td>
                              <td className="px-4 py-3">
                                <Badge variant="outline" className="font-mono">
                                  {s.classCode}
                                </Badge>
                              </td>
                              <td className="px-4 py-3 text-xs text-[#5C6660]">
                                {formatShortDate(s.joinedAt || s.createdAt)}
                              </td>
                              <td className="px-4 py-3">
                                <Badge variant={s.status === 'inactive' || s.isRestricted ? 'danger' : 'default'}>
                                  {s.status === 'inactive' || s.isRestricted ? 'Inactive' : 'Active'}
                                </Badge>
                              </td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  </Card>

                  {/* Mobile Cards */}
                  <div className="md:hidden space-y-2.5">
                    {students.map((s) => (
                      <Card key={s.id} className="p-4 flex items-center justify-between gap-2">
                        <div>
                          <p className="text-sm font-semibold text-[#1C2420]">{s.pseudonymId}</p>
                          <p className="text-xs text-[#5C6660] mt-0.5">
                            {s.classCode} · Joined {formatShortDate(s.joinedAt || s.createdAt)}
                          </p>
                        </div>
                        <Badge variant={s.status === 'inactive' || s.isRestricted ? 'danger' : 'default'}>
                          {s.status === 'inactive' || s.isRestricted ? 'Inactive' : 'Active'}
                        </Badge>
                      </Card>
                    ))}
                  </div>

                  <Pagination meta={stuMeta} onPageChange={setStuPage} loading={stuLoading} />
                </>
              )}
            </div>
          )}

          {/* Middle Section: Recent Assignments (2 cols) + Daily Progress (1 col) */}
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            <div className="lg:col-span-2 space-y-3">
              <div className="flex items-center justify-between">
                <h2 className="text-base font-semibold text-[#1C2420]">Recent Assignments</h2>
                <Link href="/assignments" className="text-xs font-medium text-[#5C6660] hover:text-[#0F3D2E]">
                  View All
                </Link>
              </div>

              {(data?.recentAssignments?.length || 0) === 0 ? (
                <Card className="p-8 text-center">
                  <BookOpen className="mx-auto h-7 w-7 text-[#5C6660]/40 mb-2" />
                  <p className="text-sm font-medium text-[#1C2420]">No assignments yet</p>
                  <p className="text-xs text-[#5C6660] mt-1">
                    {user?.role === 'student'
                      ? 'Your teacher will post assignments for your class soon.'
                      : 'Create your first classroom and essay assignment to get started.'}
                  </p>
                </Card>
              ) : (
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  {(data?.recentAssignments || []).slice(0, 4).map((a) => {
                    const target = a.targetWordCount || 300;
                    const current = a.currentWordCount || 0;
                    const pct = Math.min(100, Math.round((current / target) * 100));
                    return (
                      <Card key={a.id} className="p-5 hover:border-[#C89D3C]/60 transition-colors">
                        <div className="mb-4 flex items-center justify-between">
                          <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-[#ECE6D9] text-[#0F3D2E]">
                            <FileText className="h-4 w-4" strokeWidth={1.75} />
                          </div>
                          <Badge variant="outline" className="text-[11px]">
                            {a.language || 'English'}
                          </Badge>
                        </div>
                        <h3 className="text-sm font-semibold text-[#1C2420] line-clamp-1">{a.title}</h3>
                        <p className="text-xs text-[#5C6660] mt-0.5">{a.subject}</p>
                        <div className="mt-4 flex items-center gap-3">
                          <Progress value={pct} className="flex-1" />
                          <span className="text-[11px] font-medium text-[#5C6660] whitespace-nowrap">
                            {current}/{target} words
                          </span>
                        </div>
                      </Card>
                    );
                  })}
                </div>
              )}
            </div>

            {/* Daily Progress */}
            <div className="space-y-3">
              <h2 className="text-base font-semibold text-[#1C2420]">Daily Progress</h2>
              <Card className="p-4 space-y-2.5">
                {(data?.dailyProgress || []).map((item, idx) => (
                  <div
                    key={item.category}
                    className={`flex items-center justify-between rounded-xl px-3.5 py-2.5 text-sm transition-colors ${
                      idx === 0
                        ? 'bg-[#ECE6D9] font-medium text-[#0F3D2E]'
                        : 'text-[#5C6660] hover:bg-[#F5F1E8]'
                    }`}
                  >
                    <div className="flex items-center gap-2.5 min-w-0">
                      <AlertCircle className="h-4 w-4 shrink-0 text-[#5C6660]" strokeWidth={1.75} />
                      <span className="truncate">{item.category}</span>
                    </div>
                    <span className="text-xs font-medium text-[#5C6660] ml-2">{item.count}</span>
                  </div>
                ))}
                {data?.aiSummaryReport && (
                  <p className="pt-2 border-t border-[#DDD5C5] text-[11px] leading-relaxed text-[#5C6660]">
                    {data.aiSummaryReport}
                  </p>
                )}
              </Card>
            </div>
          </div>

          {/* Bottom Section: Recent Writing Sessions + Upcoming Deadlines */}
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            <div className="lg:col-span-2 space-y-3">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <h2 className="text-base font-semibold text-[#1C2420]">Recent Writing Sessions</h2>
                <div className="flex items-center gap-2">
                  <div className="relative">
                    <Search className="absolute left-2.5 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-[#5C6660]" />
                    <input
                      value={search}
                      onChange={(e) => setSearch(e.target.value)}
                      placeholder="Search..."
                      className="h-8 w-36 sm:w-44 rounded-lg border border-[#D8D0C0] bg-[#F7F4EE] pl-8 pr-2.5 text-xs focus:outline-none focus:border-[#0F3D2E]"
                    />
                  </div>
                  <Button asChild size="icon" variant="outline" className="h-8 w-8">
                    <Link href="/assignments" aria-label="New session">
                      <Plus className="h-4 w-4" />
                    </Link>
                  </Button>
                </div>
              </div>

              <div className="space-y-3">
                {filteredSessions.length === 0 ? (
                  <Card className="p-6 text-center text-xs text-[#5C6660]">
                    No writing sessions yet. Start an assignment to open the iPad canvas.
                  </Card>
                ) : (
                  filteredSessions.map((s) => {
                    const targetHref = user?.role === 'student' ? `/write/${s.id}` : `/review/${s.id}`;
                    return (
                      <Link key={s.id} href={targetHref} className="block">
                        <Card className="p-4 flex items-center gap-4 hover:border-[#C89D3C]/60 transition-colors">
                          <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-[#ECE6D9] text-[#0F3D2E] shrink-0">
                            <PenTool className="h-4.5 w-4.5" strokeWidth={1.75} />
                          </div>
                          <div className="min-w-0 flex-1">
                            <div className="flex items-center justify-between gap-2">
                              <p className="text-sm font-semibold text-[#1C2420] truncate">
                                {s.assignmentTitle}
                              </p>
                              <Badge variant={s.status === 'submitted' ? 'default' : 'secondary'} className="shrink-0">
                                {s.status === 'submitted' ? 'Submitted' : 'Draft'}
                              </Badge>
                            </div>
                            <div className="mt-1 flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-[#5C6660]">
                              {s.studentLabel && (
                                <span className="font-medium text-[#0F3D2E]">{s.studentLabel}</span>
                              )}
                              <span className="inline-flex items-center gap-1">
                                <FileText className="h-3 w-3" /> {s.wordCount} words
                              </span>
                              <span className="inline-flex items-center gap-1">
                                <PenTool className="h-3 w-3" /> {s.strokeCount || 0} strokes
                              </span>
                              <span className="inline-flex items-center gap-1">
                                <Clock className="h-3 w-3" /> {formatTimeAgo(s.updatedAt)}
                              </span>
                            </div>
                          </div>
                        </Card>
                      </Link>
                    );
                  })
                )}
              </div>
            </div>

            <div className="space-y-3">
              <h2 className="text-base font-semibold text-[#1C2420]">Upcoming Deadlines</h2>
              <div className="space-y-3">
                {(data?.upcomingDeadlines || []).length === 0 ? (
                  <Card className="p-6 text-center text-xs text-[#5C6660]">No upcoming deadlines.</Card>
                ) : (
                  data?.upcomingDeadlines.map((d) => (
                    <Card key={d.id} className="p-4 flex items-center gap-3.5">
                      <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#ECE6D9] text-[#0F3D2E] shrink-0">
                        <Calendar className="h-4.5 w-4.5" strokeWidth={1.75} />
                      </div>
                      <div className="min-w-0">
                        <p className="text-sm font-medium text-[#1C2420] truncate">{d.title}</p>
                        <p className="text-xs text-[#5C6660] mt-0.5">{formatShortDate(d.dueDate)}</p>
                      </div>
                    </Card>
                  ))
                )}
              </div>
            </div>
          </div>
        </>
      )}

      {/* + Add Student / Invite Modal */}
      <Dialog open={addOpen} onOpenChange={setAddOpen}>
        <DialogContent className="max-w-md">
          <DialogHeader>
            <DialogTitle>Add Student to Classroom</DialogTitle>
            <DialogDescription>
              Enroll a pseudonymized student (or share the Class Code so they can join directly).
            </DialogDescription>
          </DialogHeader>
          <form onSubmit={handleAddStudent} className="space-y-4">
            <div className="space-y-1.5">
              <Label>Classroom</Label>
              <select
                value={selectedClassId}
                onChange={(e) => setSelectedClassId(e.target.value)}
                className="flex h-10 w-full rounded-xl border border-[#D8D0C0] bg-[#F7F4EE] px-3 text-sm text-[#1C2420]"
              >
                {myClasses.map((c) => (
                  <option key={c.id} value={c.id}>
                    {c.name} ({c.classCode || c.joinCode})
                  </option>
                ))}
              </select>
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="dash-pseudonym">Pseudonym ID</Label>
              <Input
                id="dash-pseudonym"
                value={pseudonymInput}
                onChange={(e) => setPseudonymInput(e.target.value)}
                placeholder="e.g., Student_05"
              />
            </div>
            <div className="flex justify-end gap-2 pt-2">
              <Button type="button" variant="outline" onClick={() => setAddOpen(false)}>
                Cancel
              </Button>
              <Button type="submit" disabled={addingStudent}>
                {addingStudent ? (
                  <>
                    <Loader2 className="h-4 w-4 animate-spin" />
                    Adding...
                  </>
                ) : (
                  'Add Student'
                )}
              </Button>
            </div>
          </form>
        </DialogContent>
      </Dialog>

      <ProfileModal open={profileOpen} onOpenChange={setProfileOpen} />
    </div>
  );
}
