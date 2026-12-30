'use client';

import React, { useEffect, useState } from 'react';
import dynamic from 'next/dynamic';
import { AlertCircle, CheckCircle2, Sparkles, BarChart3 } from 'lucide-react';
import { api } from '@/lib/api';
import { useAuthStore } from '@/store/auth-store';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Progress } from '@/components/ui/progress';
import { DataLoadingState } from '@/components/ui/data-loading-state';

const ProgressErrorChart = dynamic(
  () => import('@/components/charts/progress-error-chart').then((m) => m.ProgressErrorChart),
  {
    ssr: false,
    loading: () => (
      <div className="flex h-full items-center justify-center text-xs text-[#5C6660]">
        Loading chart...
      </div>
    ),
  },
);

export default function ProgressPage() {
  const { user } = useAuthStore();
  const [overview, setOverview] = useState<any>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api
      .get('/analytics/dashboard')
      .then((res) => setOverview(res.data))
      .catch(() => setOverview(null))
      .finally(() => setLoading(false));
  }, []);

  const errors = (overview?.dailyProgress || []).map((e: any) => ({
    name: e.category,
    count: e.count,
    tip: e.exampleTip,
  }));

  const scores = overview?.competencyScores || null;

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-semibold tracking-tight text-neutral-900">
          Progress &amp; Learning Analytics
        </h1>
        <p className="text-sm text-neutral-500 mt-0.5">
          {user?.role === 'student'
            ? 'Live competency scores and recurring focus areas from your MongoDB writing sessions.'
            : 'Live recurring writing error patterns and competency overview across your students.'}
        </p>
      </div>

      {loading ? (
        <DataLoadingState message="Loading progress analytics..." rows={6} />
      ) : errors.length === 0 && !scores ? (
        <Card className="p-12 text-center">
          <BarChart3 className="mx-auto h-8 w-8 text-neutral-300 mb-3" />
          <p className="text-sm font-medium text-neutral-900">No analytics data yet</p>
          <p className="text-xs text-neutral-500 mt-1">
            Submit an essay in the Writing Canvas to generate live error patterns and competency scores.
          </p>
        </Card>
      ) : (
        <>
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            <Card className="lg:col-span-2">
              <CardHeader>
                <CardTitle>Recurring Error Areas</CardTitle>
                <CardDescription>Detected dynamically from submitted writing sessions</CardDescription>
              </CardHeader>
              <CardContent className="h-72">
                {errors.length === 0 ? (
                  <div className="flex h-full items-center justify-center text-xs text-neutral-500">
                    No recurring errors detected yet.
                  </div>
                ) : (
                  <ProgressErrorChart data={errors} />
                )}
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle>Competency Scores</CardTitle>
                <CardDescription>Live writing skill profile</CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                {scores ? (
                  [
                    { label: 'Argumentation', value: scores.argumentation },
                    { label: 'Structure & Flow', value: scores.structure },
                    { label: 'Grammar & Style', value: scores.grammar },
                    { label: 'Critical Thinking', value: scores.criticalThinking },
                  ].map((item) => (
                    <div key={item.label} className="space-y-1.5">
                      <div className="flex items-center justify-between text-xs font-medium">
                        <span className="text-neutral-700">{item.label}</span>
                        <span className="text-neutral-900">{item.value}%</span>
                      </div>
                      <Progress value={item.value} />
                    </div>
                  ))
                ) : (
                  <p className="text-xs text-neutral-500">Submit an essay to compute scores.</p>
                )}
              </CardContent>
            </Card>
          </div>

          <Card className="p-5 space-y-3">
            <div className="flex items-center gap-2">
              <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-neutral-900 text-white">
                <Sparkles className="h-4 w-4" />
              </div>
              <h2 className="text-sm font-semibold text-neutral-900">AI Summary Report</h2>
            </div>
            <p className="text-sm text-neutral-600 leading-relaxed">
              {overview?.aiSummaryReport ||
                'Submit an essay to generate a live AI summary report.'}
            </p>
            {errors.length > 0 && (
              <div className="grid grid-cols-1 md:grid-cols-3 gap-3 pt-2">
                {errors.map((err: any) => (
                  <div key={err.name} className="rounded-xl border border-neutral-100 bg-neutral-50 p-3.5">
                    <div className="flex items-center gap-1.5 text-xs font-semibold text-neutral-900">
                      {err.count > 1 ? (
                        <AlertCircle className="h-3.5 w-3.5" />
                      ) : (
                        <CheckCircle2 className="h-3.5 w-3.5" />
                      )}
                      {err.name}
                    </div>
                    <p className="mt-1 text-xs text-neutral-500">{err.tip || 'Keep refining this area.'}</p>
                  </div>
                ))}
              </div>
            )}
          </Card>
        </>
      )}
    </div>
  );
}
