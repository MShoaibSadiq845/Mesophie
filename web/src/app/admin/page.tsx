'use client';

import React, { useCallback, useEffect, useState } from 'react';
import {
  ResponsiveContainer,
  AreaChart,
  Area,
  BarChart,
  Bar,
  PieChart,
  Pie,
  Cell,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
} from 'recharts';
import {
  Users,
  GraduationCap,
  FolderKanban,
  FileText,
  PenTool,
  Sparkles,
  ShieldAlert,
  RefreshCw,
} from 'lucide-react';
import { api } from '@/lib/api';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { DataLoadingState } from '@/components/ui/data-loading-state';
import { ErrorState } from '@/components/ui/error-state';
import { formatTimeAgo } from '@/lib/utils';

export default function AdminOverviewPage() {
  const [days, setDays] = useState<7 | 30>(7);
  const [data, setData] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(false);

  const load = useCallback(
    async (silent = false) => {
      if (!silent) setLoading(true);
      setError(false);
      try {
        const res = await api.get(`/admin/overview?days=${days}`);
        setData(res.data);
      } catch {
        if (!silent) setError(true);
      } finally {
        if (!silent) setLoading(false);
      }
    },
    [days],
  );

  useEffect(() => {
    load();
    const timer = setInterval(() => load(true), 30000);
    return () => clearInterval(timer);
  }, [load]);

  const kpis = data?.kpis || {};
  const kpiCards = [
    { label: 'Total Teachers', value: kpis.totalTeachers ?? 0, icon: Users },
    { label: 'Total Students', value: kpis.totalStudents ?? 0, icon: GraduationCap },
    { label: 'Classrooms', value: kpis.totalClassrooms ?? 0, icon: FolderKanban },
    { label: 'Assignments', value: kpis.totalAssignments ?? 0, icon: FileText },
    { label: 'Writing Sessions', value: kpis.totalSessions ?? 0, icon: PenTool },
    { label: 'AI Hints', value: kpis.totalAiHints ?? 0, icon: Sparkles },
    { label: 'Restricted', value: kpis.restrictedAccounts ?? 0, icon: ShieldAlert, danger: true },
  ];

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <div className="inline-flex items-center gap-2 rounded-full border border-[#C89D3C]/40 bg-[#C89D3C]/12 px-3 py-0.5 text-[11px] font-semibold text-[#0F3D2E] mb-1.5">
            <span className="h-2 w-2 rounded-full bg-[#0F3D2E] animate-pulse" />
            Live · {data?.updatedAt ? `Updated ${formatTimeAgo(data.updatedAt)}` : 'Syncing...'}
          </div>
          <h1 className="text-2xl font-semibold tracking-tight text-[#1C2420]">Admin Overview</h1>
          <p className="text-sm text-[#5C6660] mt-0.5">
            Real-time platform activity, user metrics, and account moderation.
          </p>
        </div>

        <div className="flex items-center gap-2">
          <div className="inline-flex rounded-xl bg-[#ECE6D9] p-1">
            {([7, 30] as const).map((d) => (
              <button
                key={d}
                type="button"
                onClick={() => setDays(d)}
                className={`rounded-lg px-3 py-1 text-xs font-medium transition-all focus:outline-none ${
                  days === d
                    ? 'bg-[#FBF9F5] text-[#0F3D2E] border border-[#C89D3C]/40 shadow-sm'
                    : 'text-[#5C6660] border border-transparent hover:text-[#1C2420]'
                }`}
              >
                {d} Days
              </button>
            ))}
          </div>
          <Button variant="outline" size="sm" onClick={() => load()}>
            <RefreshCw className="h-3.5 w-3.5" />
            Refresh
          </Button>
        </div>
      </div>

      {error ? (
        <ErrorState
          title="Could not load admin overview"
          description="Ensure the API server is running and you are signed in as an administrator."
          onRetry={() => load()}
        />
      ) : loading ? (
        <DataLoadingState message="Loading overview data..." rows={6} />
      ) : (
        <>
          {/* KPI Summary Cards */}
          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-7 gap-3.5">
            {kpiCards.map((c) => {
              const Icon = c.icon;
              return (
                <Card key={c.label} className="p-4 flex flex-col justify-between gap-3">
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-medium text-[#5C6660]">{c.label}</span>
                    <div
                      className={`flex h-8 w-8 items-center justify-center rounded-lg ${
                        c.danger ? 'bg-red-50 text-red-700' : 'bg-[#0F3D2E] text-[#FBF9F5]'
                      }`}
                    >
                      <Icon className="h-4 w-4" />
                    </div>
                  </div>
                  <p className="text-2xl font-semibold tracking-tight text-[#1C2420]">{c.value}</p>
                </Card>
              );
            })}
          </div>

          {/* Charts Row 1: Area Chart + Bar Chart */}
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            <Card className="lg:col-span-2">
              <CardHeader>
                <CardTitle>Daily Writing Sessions &amp; AI Hints</CardTitle>
                <CardDescription>Activity over the last {days} days from MongoDB</CardDescription>
              </CardHeader>
              <CardContent className="h-72">
                <ResponsiveContainer width="100%" height="100%">
                  <AreaChart data={data?.timeSeries || []} margin={{ top: 10, right: 16, left: -16, bottom: 0 }}>
                    <defs>
                      <linearGradient id="sessionsGrad" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="5%" stopColor="#0F3D2E" stopOpacity={0.28} />
                        <stop offset="95%" stopColor="#0F3D2E" stopOpacity={0} />
                      </linearGradient>
                      <linearGradient id="hintsGrad" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="5%" stopColor="#C89D3C" stopOpacity={0.35} />
                        <stop offset="95%" stopColor="#C89D3C" stopOpacity={0} />
                      </linearGradient>
                    </defs>
                    <CartesianGrid strokeDasharray="3 3" stroke="#E8E1D3" vertical={false} />
                    <XAxis dataKey="date" tick={{ fontSize: 11, fill: '#5C6660' }} axisLine={false} tickLine={false} />
                    <YAxis tick={{ fontSize: 11, fill: '#5C6660' }} axisLine={false} tickLine={false} allowDecimals={false} />
                    <Tooltip
                      contentStyle={{
                        backgroundColor: '#FBF9F5',
                        borderColor: '#DDD5C5',
                        borderRadius: 12,
                        fontSize: 12,
                      }}
                    />
                    <Legend wrapperStyle={{ fontSize: 12 }} />
                    <Area
                      type="monotone"
                      dataKey="sessions"
                      name="Writing Sessions"
                      stroke="#0F3D2E"
                      strokeWidth={2}
                      fillOpacity={1}
                      fill="url(#sessionsGrad)"
                    />
                    <Area
                      type="monotone"
                      dataKey="aiHints"
                      name="AI Hints"
                      stroke="#C89D3C"
                      strokeWidth={2}
                      fillOpacity={1}
                      fill="url(#hintsGrad)"
                    />
                  </AreaChart>
                </ResponsiveContainer>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle>Verified Students per Teacher</CardTitle>
                <CardDescription>Live class &amp; student counts per teacher</CardDescription>
              </CardHeader>
              <CardContent className="h-72">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart
                    data={
                      data?.teacherStudentBars?.length > 0
                        ? data.teacherStudentBars
                        : data?.entityActivity || []
                    }
                    margin={{ top: 10, right: 12, left: -16, bottom: 0 }}
                  >
                    <CartesianGrid strokeDasharray="3 3" stroke="#E8E1D3" vertical={false} />
                    <XAxis dataKey="name" tick={{ fontSize: 11, fill: '#5C6660' }} axisLine={false} tickLine={false} />
                    <YAxis tick={{ fontSize: 11, fill: '#5C6660' }} axisLine={false} tickLine={false} allowDecimals={false} />
                    <Tooltip
                      contentStyle={{
                        backgroundColor: '#FBF9F5',
                        borderColor: '#DDD5C5',
                        borderRadius: 12,
                        fontSize: 12,
                      }}
                    />
                    <Bar
                      dataKey={data?.teacherStudentBars?.length > 0 ? 'students' : 'count'}
                      name="Students"
                      fill="#0F3D2E"
                      radius={[8, 8, 0, 0]}
                      maxBarSize={48}
                    />
                  </BarChart>
                </ResponsiveContainer>
              </CardContent>
            </Card>
          </div>

          {/* Charts Row 2: Two Donut Charts */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <Card>
              <CardHeader>
                <CardTitle>Account Status</CardTitle>
                <CardDescription>Active vs. Restricted teachers &amp; students</CardDescription>
              </CardHeader>
              <CardContent className="h-64">
                <ResponsiveContainer width="100%" height="100%">
                  <PieChart>
                    <Pie
                      data={data?.accountStatusBreakdown || []}
                      dataKey="value"
                      nameKey="name"
                      cx="50%"
                      cy="50%"
                      innerRadius={55}
                      outerRadius={82}
                      paddingAngle={4}
                    >
                      {(data?.accountStatusBreakdown || []).map((entry: any) => (
                        <Cell key={entry.name} fill={entry.color} />
                      ))}
                    </Pie>
                    <Tooltip
                      contentStyle={{
                        backgroundColor: '#FBF9F5',
                        borderColor: '#DDD5C5',
                        borderRadius: 12,
                        fontSize: 12,
                      }}
                    />
                    <Legend wrapperStyle={{ fontSize: 12 }} />
                  </PieChart>
                </ResponsiveContainer>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle>AI Provider Usage</CardTitle>
                <CardDescription>Live OpenAI vs. Local Socratic Engine</CardDescription>
              </CardHeader>
              <CardContent className="h-64">
                <ResponsiveContainer width="100%" height="100%">
                  <PieChart>
                    <Pie
                      data={data?.aiProviderBreakdown || []}
                      dataKey="value"
                      nameKey="name"
                      cx="50%"
                      cy="50%"
                      innerRadius={55}
                      outerRadius={82}
                      paddingAngle={4}
                    >
                      {(data?.aiProviderBreakdown || []).map((entry: any) => (
                        <Cell key={entry.name} fill={entry.color} />
                      ))}
                    </Pie>
                    <Tooltip
                      contentStyle={{
                        backgroundColor: '#FBF9F5',
                        borderColor: '#DDD5C5',
                        borderRadius: 12,
                        fontSize: 12,
                      }}
                    />
                    <Legend wrapperStyle={{ fontSize: 12 }} />
                  </PieChart>
                </ResponsiveContainer>
              </CardContent>
            </Card>
          </div>
        </>
      )}
    </div>
  );
}
