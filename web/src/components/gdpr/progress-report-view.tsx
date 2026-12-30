'use client';

import React from 'react';
import {
  ResponsiveContainer,
  BarChart,
  Bar,
  LineChart,
  Line,
  XAxis,
  YAxis,
  Tooltip,
  CartesianGrid,
  Legend,
} from 'recharts';
import {
  Feather,
  Printer,
  X,
  Users,
  BookOpen,
  FileText,
  TrendingUp,
  BarChart3,
  Activity,
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { DataLoadingState } from '@/components/ui/data-loading-state';

export interface ProgressReportData {
  generatedAt: string;
  teacher: {
    id: string;
    name: string;
    email?: string;
    role: string;
  };
  summary: {
    totalClasses: number;
    totalStudents: number;
    totalAssignments: number;
    totalSessions: number;
    submittedSessions: number;
    totalAiHints: number;
    averageProgressPercent: number;
  };
  classBreakdown: {
    classId: string;
    className: string;
    classCode: string;
    studentCount: number;
    assignmentCount: number;
    completedCount: number;
    completionRate: number;
    avgProgress: number;
  }[];
  activitySeries: {
    date: string;
    sessions: number;
    hints: number;
  }[];
  studentRecords: {
    studentId: string;
    pseudonymId: string;
    classId: string;
    className: string;
    classCode: string;
    assignmentsCompleted: number;
    totalAssignments: number;
    writingSessions: number;
    submittedSessions: number;
    aiHintsUsed: number;
    progressPercent: number;
    status: 'Completed' | 'In Progress' | 'Not Started' | string;
  }[];
}

interface ProgressReportViewProps {
  open: boolean;
  loading: boolean;
  report: ProgressReportData | null;
  onClose: () => void;
  onPrint: () => void;
}

export function ProgressReportView({
  open,
  loading,
  report,
  onClose,
  onPrint,
}: ProgressReportViewProps) {
  if (!open) return null;

  const formattedDate = report?.generatedAt
    ? new Date(report.generatedAt).toLocaleDateString('en-GB', {
        day: '2-digit',
        month: 'short',
        year: 'numeric',
        hour: '2-digit',
        minute: '2-digit',
      })
    : '';

  return (
    <div
      id="mesophia-progress-report"
      className="print-report-shell fixed inset-0 z-50 overflow-y-auto bg-[#F5F1E8] p-4 sm:p-8"
    >
      <div className="mx-auto max-w-6xl space-y-6">
        {/* Top Action Bar (hidden when printing) */}
        <div className="no-print flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-[#DDD5C5] bg-[#FBF9F5] px-5 py-3.5 shadow-sm">
          <div className="flex items-center gap-2.5">
            <div className="flex h-8 w-8 items-center justify-center rounded-xl bg-[#0F3D2E] text-[#FBF9F5]">
              <Feather className="h-4 w-4" />
            </div>
            <div>
              <p className="text-sm font-semibold text-[#0F3D2E]">
                Softcopy Progress Report
              </p>
              <p className="text-[11px] text-[#5C6660]">
                GDPR Article 20 · Pseudonymized classroom analytics
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <Button onClick={onPrint} disabled={loading || !report}>
              <Printer className="h-4 w-4" />
              Print / Save as PDF
            </Button>
            <Button variant="outline" onClick={onClose}>
              <X className="h-4 w-4" />
              Close
            </Button>
          </div>
        </div>

        {loading || !report ? (
          <DataLoadingState message="Compiling student progress report..." rows={6} />
        ) : (
          <div className="space-y-6 rounded-3xl border border-[#DDD5C5] bg-[#FBF9F5] p-6 sm:p-8 shadow-sm print:border-0 print:shadow-none print:p-0 print:bg-white">
            {/* Printable Report Header */}
            <div className="print-avoid-break flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-[#DDD5C5] pb-5">
              <div className="flex items-center gap-3">
                <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-[#0F3D2E] text-[#FBF9F5]">
                  <Feather className="h-5 w-5" />
                </div>
                <div>
                  <h1 className="font-serif text-2xl font-semibold tracking-tight text-[#0F3D2E]">
                    Mesophia — Student Progress Report
                  </h1>
                  <p className="text-xs text-[#5C6660] mt-0.5">
                    Educator: <span className="font-semibold text-[#1C2420]">{report.teacher.name}</span>
                    {report.teacher.email ? ` (${report.teacher.email})` : ''}
                  </p>
                </div>
              </div>
              <div className="text-left sm:text-right text-xs text-[#5C6660]">
                <p className="font-medium text-[#0F3D2E]">Generated on {formattedDate}</p>
                <p className="mt-0.5">EU-Central (Frankfurt) · Zero Student Emails Stored</p>
              </div>
            </div>

            {/* Summary KPIs */}
            <div className="print-avoid-break grid grid-cols-2 lg:grid-cols-4 gap-4">
              <div className="rounded-2xl border border-[#DDD5C5] bg-[#F5F1E8]/60 p-4">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-medium text-[#5C6660]">Total Classes</span>
                  <BookOpen className="h-4 w-4 text-[#0F3D2E]" />
                </div>
                <p className="mt-2 text-2xl font-semibold text-[#0F3D2E]">
                  {report.summary.totalClasses}
                </p>
              </div>

              <div className="rounded-2xl border border-[#DDD5C5] bg-[#F5F1E8]/60 p-4">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-medium text-[#5C6660]">Pseudonymized Students</span>
                  <Users className="h-4 w-4 text-[#0F3D2E]" />
                </div>
                <p className="mt-2 text-2xl font-semibold text-[#0F3D2E]">
                  {report.summary.totalStudents}
                </p>
              </div>

              <div className="rounded-2xl border border-[#DDD5C5] bg-[#F5F1E8]/60 p-4">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-medium text-[#5C6660]">Total Assignments</span>
                  <FileText className="h-4 w-4 text-[#C89D3C]" />
                </div>
                <p className="mt-2 text-2xl font-semibold text-[#0F3D2E]">
                  {report.summary.totalAssignments}
                </p>
              </div>

              <div className="rounded-2xl border border-[#DDD5C5] bg-[#F5F1E8]/60 p-4">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-medium text-[#5C6660]">Average Progress</span>
                  <TrendingUp className="h-4 w-4 text-[#0F3D2E]" />
                </div>
                <p className="mt-2 text-2xl font-semibold text-[#0F3D2E]">
                  {report.summary.averageProgressPercent}%
                </p>
              </div>
            </div>

            {/* Visual Graphs / Charts */}
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              <div className="print-avoid-break rounded-2xl border border-[#DDD5C5] bg-[#FBF9F5] p-5">
                <div className="mb-4 flex items-center gap-2">
                  <BarChart3 className="h-4 w-4 text-[#0F3D2E]" />
                  <div>
                    <h2 className="text-sm font-semibold text-[#0F3D2E]">
                      Progress &amp; Completion by Class
                    </h2>
                    <p className="text-[11px] text-[#5C6660]">
                      Average student progress and assignment completion rate (%)
                    </p>
                  </div>
                </div>
                <div className="h-64 w-full">
                  {report.classBreakdown.length === 0 ? (
                    <div className="flex h-full items-center justify-center text-xs text-[#5C6660]">
                      No classrooms available yet.
                    </div>
                  ) : (
                    <ResponsiveContainer width="100%" height="100%">
                      <BarChart
                        data={report.classBreakdown}
                        margin={{ top: 8, right: 12, left: -16, bottom: 0 }}
                      >
                        <CartesianGrid strokeDasharray="3 3" stroke="#DDD5C5" vertical={false} />
                        <XAxis
                          dataKey="classCode"
                          tick={{ fontSize: 11, fill: '#5C6660' }}
                          axisLine={false}
                          tickLine={false}
                        />
                        <YAxis
                          domain={[0, 100]}
                          tick={{ fontSize: 11, fill: '#5C6660' }}
                          axisLine={false}
                          tickLine={false}
                        />
                        <Tooltip
                          contentStyle={{
                            borderRadius: 12,
                            border: '1px solid #DDD5C5',
                            backgroundColor: '#FBF9F5',
                            fontSize: 12,
                          }}
                        />
                        <Legend wrapperStyle={{ fontSize: 11 }} />
                        <Bar
                          dataKey="avgProgress"
                          name="Avg Progress (%)"
                          fill="#0F3D2E"
                          radius={[6, 6, 0, 0]}
                          maxBarSize={36}
                        />
                        <Bar
                          dataKey="completionRate"
                          name="Completion Rate (%)"
                          fill="#C89D3C"
                          radius={[6, 6, 0, 0]}
                          maxBarSize={36}
                        />
                      </BarChart>
                    </ResponsiveContainer>
                  )}
                </div>
              </div>

              <div className="print-avoid-break rounded-2xl border border-[#DDD5C5] bg-[#FBF9F5] p-5">
                <div className="mb-4 flex items-center gap-2">
                  <Activity className="h-4 w-4 text-[#C89D3C]" />
                  <div>
                    <h2 className="text-sm font-semibold text-[#0F3D2E]">
                      Writing &amp; AI Hint Activity (Last 7 Days)
                    </h2>
                    <p className="text-[11px] text-[#5C6660]">
                      Daily writing sessions and Socratic AI hints across your classes
                    </p>
                  </div>
                </div>
                <div className="h-64 w-full">
                  <ResponsiveContainer width="100%" height="100%">
                    <LineChart
                      data={report.activitySeries}
                      margin={{ top: 8, right: 12, left: -16, bottom: 0 }}
                    >
                      <CartesianGrid strokeDasharray="3 3" stroke="#DDD5C5" vertical={false} />
                      <XAxis
                        dataKey="date"
                        tick={{ fontSize: 11, fill: '#5C6660' }}
                        axisLine={false}
                        tickLine={false}
                      />
                      <YAxis
                        allowDecimals={false}
                        tick={{ fontSize: 11, fill: '#5C6660' }}
                        axisLine={false}
                        tickLine={false}
                      />
                      <Tooltip
                        contentStyle={{
                          borderRadius: 12,
                          border: '1px solid #DDD5C5',
                          backgroundColor: '#FBF9F5',
                          fontSize: 12,
                        }}
                      />
                      <Legend wrapperStyle={{ fontSize: 11 }} />
                      <Line
                        type="monotone"
                        dataKey="sessions"
                        name="Writing Sessions"
                        stroke="#0F3D2E"
                        strokeWidth={2.5}
                        dot={{ r: 3.5, fill: '#0F3D2E' }}
                      />
                      <Line
                        type="monotone"
                        dataKey="hints"
                        name="AI Hints Used"
                        stroke="#C89D3C"
                        strokeWidth={2.5}
                        dot={{ r: 3.5, fill: '#C89D3C' }}
                      />
                    </LineChart>
                  </ResponsiveContainer>
                </div>
              </div>
            </div>

            {/* Detailed Student Record Table */}
            <div className="rounded-2xl border border-[#DDD5C5] bg-[#FBF9F5] overflow-hidden">
              <div className="border-b border-[#DDD5C5] px-5 py-3.5 flex flex-wrap items-center justify-between gap-2">
                <div>
                  <h2 className="text-sm font-semibold text-[#0F3D2E]">
                    Detailed Student Records ({report.studentRecords.length})
                  </h2>
                  <p className="text-[11px] text-[#5C6660]">
                    Pseudonymized student progress across assignments, writing sessions, and AI hints
                  </p>
                </div>
                <span className="text-[11px] font-medium text-[#5C6660]">
                  {report.summary.submittedSessions} submitted sessions · {report.summary.totalAiHints} AI hints
                </span>
              </div>

              {report.studentRecords.length === 0 ? (
                <div className="p-10 text-center text-xs text-[#5C6660]">
                  No student records found for your classes yet.
                </div>
              ) : (
                <div className="overflow-x-auto">
                  <table className="w-full text-left text-xs">
                    <thead className="bg-[#ECE6D9]/60 text-[#0F3D2E] uppercase tracking-wider text-[11px]">
                      <tr>
                        <th className="px-4 py-3 font-semibold">Pseudonym ID</th>
                        <th className="px-4 py-3 font-semibold">Class / Code</th>
                        <th className="px-4 py-3 font-semibold">Assignments Completed</th>
                        <th className="px-4 py-3 font-semibold">Writing Sessions</th>
                        <th className="px-4 py-3 font-semibold">AI Hints Used</th>
                        <th className="px-4 py-3 font-semibold">Progress Status</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-[#DDD5C5]/70">
                      {report.studentRecords.map((row) => (
                        <tr key={row.studentId} className="print-avoid-break hover:bg-[#F5F1E8]/50">
                          <td className="px-4 py-3 font-semibold text-[#0F3D2E]">
                            {row.pseudonymId}
                          </td>
                          <td className="px-4 py-3 text-[#1C2420]">
                            <span className="font-medium">{row.className}</span>
                            <span className="ml-1.5 rounded-md border border-[#DDD5C5] bg-[#F5F1E8] px-1.5 py-0.5 font-mono text-[10px] text-[#0F3D2E]">
                              {row.classCode}
                            </span>
                          </td>
                          <td className="px-4 py-3 text-[#1C2420]">
                            {row.assignmentsCompleted} / {row.totalAssignments}
                          </td>
                          <td className="px-4 py-3 text-[#1C2420]">{row.writingSessions}</td>
                          <td className="px-4 py-3 text-[#1C2420]">{row.aiHintsUsed}</td>
                          <td className="px-4 py-3">
                            <div className="flex items-center gap-2">
                              <Badge
                                variant="outline"
                                className={
                                  row.status === 'Completed'
                                    ? 'border-[#0F3D2E]/30 bg-[#0F3D2E]/10 text-[#0F3D2E]'
                                    : row.status === 'In Progress'
                                      ? 'border-[#C89D3C]/50 bg-[#C89D3C]/15 text-[#0F3D2E]'
                                      : 'border-[#DDD5C5] bg-[#F5F1E8] text-[#5C6660]'
                                }
                              >
                                {row.status} ({row.progressPercent}%)
                              </Badge>
                            </div>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
