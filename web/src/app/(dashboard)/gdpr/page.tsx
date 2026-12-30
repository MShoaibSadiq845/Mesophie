'use client';

import React, { useCallback, useEffect, useState } from 'react';
import dynamic from 'next/dynamic';
import { useRouter } from 'next/navigation';
import { toast } from 'sonner';
import {
  ShieldCheck,
  Trash2,
  Server,
  Lock,
  BarChart3,
  Printer,
  FileSpreadsheet,
  RefreshCw,
  CheckCircle2,
} from 'lucide-react';
import { api } from '@/lib/api';
import { useAuthStore } from '@/store/auth-store';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { ConfirmDialog } from '@/components/ui/confirm-dialog';
import type { ProgressReportData } from '@/components/gdpr/progress-report-view';

const ProgressReportView = dynamic(
  () =>
    import('@/components/gdpr/progress-report-view').then((m) => m.ProgressReportView),
  { ssr: false },
);

interface PrivacyStatusData {
  checkedAt: string;
  euHosting: {
    region: string;
    city: string;
    status: string;
    sessionsProtected: number;
  };
  piiScrubber: {
    active: boolean;
    status: string;
    aiCallsScrubbed: number;
    maskedPatterns: string[];
  };
  encryption: {
    status: string;
    transport: string;
    atRest: string;
    databaseSsl: boolean;
    cookiePolicy: string;
  };
}

export default function GdprSettingsPage() {
  const router = useRouter();
  const { user, logout } = useAuthStore();
  const [reportOpen, setReportOpen] = useState(false);
  const [loadingReport, setLoadingReport] = useState(false);
  const [reportData, setReportData] = useState<ProgressReportData | null>(null);
  const [eraseOpen, setEraseOpen] = useState(false);
  const [erasing, setErasing] = useState(false);
  const [statusData, setStatusData] = useState<PrivacyStatusData | null>(null);
  const [statusLoading, setStatusLoading] = useState(true);
  const [activeCard, setActiveCard] = useState<'hosting' | 'pii' | 'encryption' | null>(null);

  const loadPrivacyStatus = useCallback(async (showToast = false) => {
    setStatusLoading(true);
    try {
      const { data } = await api.get<PrivacyStatusData>('/gdpr/status');
      setStatusData(data);
      if (showToast) toast.success('Privacy status verified live.');
    } catch {
      if (showToast) toast.error('Could not refresh privacy status.');
    } finally {
      setStatusLoading(false);
    }
  }, []);

  useEffect(() => {
    loadPrivacyStatus(false);
  }, [loadPrivacyStatus]);

  const loadProgressReport = async (): Promise<ProgressReportData | null> => {
    setLoadingReport(true);
    try {
      const { data } = await api.get<ProgressReportData>('/gdpr/progress-report');
      setReportData(data);
      return data;
    } catch {
      toast.error('Could not load student progress report.');
      return null;
    } finally {
      setLoadingReport(false);
    }
  };

  const handleViewProgress = async () => {
    setReportOpen(true);
    await loadProgressReport();
  };

  const handlePrintReport = async () => {
    setReportOpen(true);
    const data = reportData ?? (await loadProgressReport());
    if (!data) return;
    setTimeout(() => {
      window.print();
    }, 350);
  };

  const handleErase = async () => {
    if (!user) return;
    setErasing(true);
    try {
      await api.delete(`/gdpr/erase/${user.id}`);
      toast.success('All data permanently erased (GDPR Art. 17).');
      await logout();
      router.replace('/');
    } catch {
      toast.error('Could not erase data.');
    } finally {
      setErasing(false);
    }
  };

  return (
    <>
      <div className="no-print space-y-6 max-w-4xl">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight text-neutral-900">
            GDPR &amp; Privacy Settings
          </h1>
          <p className="text-sm text-neutral-500 mt-0.5">
            Full transparency, EU data residency, softcopy progress reports, and Right to Erasure.
          </p>
        </div>

        {/* EU Privacy Architecture Status (Live Dynamic Cards) */}
        <div className="space-y-3">
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <button
              type="button"
              onClick={() => setActiveCard((prev) => (prev === 'hosting' ? null : 'hosting'))}
              className={`text-left rounded-2xl border bg-[#FBF9F5] p-4 flex items-center justify-between gap-3 transition-all shadow-sm hover:border-[#C89D3C]/70 hover:shadow-md ${
                activeCard === 'hosting' ? 'border-[#0F3D2E] ring-1 ring-[#0F3D2E]/20' : 'border-[#DDD5C5]'
              }`}
            >
              <div className="flex items-center gap-3 min-w-0">
                <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#0F3D2E] text-[#FBF9F5] shrink-0">
                  <Server className="h-4 w-4" />
                </div>
                <div className="min-w-0">
                  <p className="text-xs font-semibold text-[#0F3D2E]">EU Hosting</p>
                  <p className="text-[11px] text-[#5C6660] truncate">
                    {statusLoading
                      ? 'Checking region...'
                      : `${statusData?.euHosting.city || 'Frankfurt'} · ${statusData?.euHosting.region || 'eu-central-1'}`}
                  </p>
                </div>
              </div>
              <span className="inline-flex items-center gap-1 rounded-full bg-[#0F3D2E]/10 px-2 py-0.5 text-[10px] font-semibold text-[#0F3D2E] shrink-0">
                <span className="h-1.5 w-1.5 rounded-full bg-[#15803D] animate-pulse" />
                {statusData?.euHosting.status || 'Active'}
              </span>
            </button>

            <button
              type="button"
              onClick={() => setActiveCard((prev) => (prev === 'pii' ? null : 'pii'))}
              className={`text-left rounded-2xl border bg-[#FBF9F5] p-4 flex items-center justify-between gap-3 transition-all shadow-sm hover:border-[#C89D3C]/70 hover:shadow-md ${
                activeCard === 'pii' ? 'border-[#0F3D2E] ring-1 ring-[#0F3D2E]/20' : 'border-[#DDD5C5]'
              }`}
            >
              <div className="flex items-center gap-3 min-w-0">
                <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#0F3D2E] text-[#FBF9F5] shrink-0">
                  <Lock className="h-4 w-4" />
                </div>
                <div className="min-w-0">
                  <p className="text-xs font-semibold text-[#0F3D2E]">PII Scrubber</p>
                  <p className="text-[11px] text-[#5C6660] truncate">
                    {statusLoading
                      ? 'Verifying...'
                      : `${statusData?.piiScrubber.aiCallsScrubbed ?? 0} AI calls scrubbed`}
                  </p>
                </div>
              </div>
              <span className="inline-flex items-center gap-1 rounded-full bg-[#0F3D2E]/10 px-2 py-0.5 text-[10px] font-semibold text-[#0F3D2E] shrink-0">
                <span className="h-1.5 w-1.5 rounded-full bg-[#15803D] animate-pulse" />
                {statusData?.piiScrubber.status || 'Active'}
              </span>
            </button>

            <button
              type="button"
              onClick={() => setActiveCard((prev) => (prev === 'encryption' ? null : 'encryption'))}
              className={`text-left rounded-2xl border bg-[#FBF9F5] p-4 flex items-center justify-between gap-3 transition-all shadow-sm hover:border-[#C89D3C]/70 hover:shadow-md ${
                activeCard === 'encryption' ? 'border-[#0F3D2E] ring-1 ring-[#0F3D2E]/20' : 'border-[#DDD5C5]'
              }`}
            >
              <div className="flex items-center gap-3 min-w-0">
                <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#0F3D2E] text-[#FBF9F5] shrink-0">
                  <ShieldCheck className="h-4 w-4" />
                </div>
                <div className="min-w-0">
                  <p className="text-xs font-semibold text-[#0F3D2E]">Encryption</p>
                  <p className="text-[11px] text-[#5C6660] truncate">
                    {statusLoading
                      ? 'Checking TLS...'
                      : `${statusData?.encryption.transport || 'TLS 1.3'} · ${statusData?.encryption.atRest || 'AES-256'}`}
                  </p>
                </div>
              </div>
              <span className="inline-flex items-center gap-1 rounded-full bg-[#0F3D2E]/10 px-2 py-0.5 text-[10px] font-semibold text-[#0F3D2E] shrink-0">
                <span className="h-1.5 w-1.5 rounded-full bg-[#15803D] animate-pulse" />
                {statusData?.encryption.status || 'Active'}
              </span>
            </button>
          </div>

          {activeCard && statusData && (
            <div className="rounded-2xl border border-[#C89D3C]/50 bg-[#FBF9F5] p-4 shadow-sm flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div className="space-y-1 text-xs text-[#1C2420]">
                {activeCard === 'hosting' && (
                  <>
                    <p className="font-semibold text-[#0F3D2E] flex items-center gap-1.5">
                      <CheckCircle2 className="h-3.5 w-3.5 text-[#15803D]" />
                      EU-Central Residency Verified ({statusData.euHosting.region})
                    </p>
                    <p className="text-[#5C6660]">
                      Currently protecting <span className="font-semibold text-[#0F3D2E]">{statusData.euHosting.sessionsProtected}</span> writing sessions in {statusData.euHosting.city}.
                    </p>
                  </>
                )}
                {activeCard === 'pii' && (
                  <>
                    <p className="font-semibold text-[#0F3D2E] flex items-center gap-1.5">
                      <CheckCircle2 className="h-3.5 w-3.5 text-[#15803D]" />
                      Automatic PII Scrubber Running Before Every AI Call
                    </p>
                    <p className="text-[#5C6660]">
                      Masked patterns: {statusData.piiScrubber.maskedPatterns.join(', ')} · Total scrubbed requests: <span className="font-semibold text-[#0F3D2E]">{statusData.piiScrubber.aiCallsScrubbed}</span>
                    </p>
                  </>
                )}
                {activeCard === 'encryption' && (
                  <>
                    <p className="font-semibold text-[#0F3D2E] flex items-center gap-1.5">
                      <CheckCircle2 className="h-3.5 w-3.5 text-[#15803D]" />
                      End-to-End Transport &amp; Storage Encryption Active
                    </p>
                    <p className="text-[#5C6660]">
                      {statusData.encryption.transport} · {statusData.encryption.atRest} · MongoDB SSL: {statusData.encryption.databaseSsl ? 'Enabled' : 'Standard'} · {statusData.encryption.cookiePolicy}
                    </p>
                  </>
                )}
              </div>
              <Button
                variant="outline"
                size="sm"
                onClick={() => loadPrivacyStatus(true)}
                disabled={statusLoading}
                className="shrink-0"
              >
                <RefreshCw className={`h-3.5 w-3.5 ${statusLoading ? 'animate-spin' : ''}`} />
                Verify Live
              </Button>
            </div>
          )}
        </div>

        {/* Account Identity Card */}
        <Card>
          <CardHeader>
            <CardTitle>Active Identity</CardTitle>
            <CardDescription>Pseudonymized data model minimizes personal identifiers</CardDescription>
          </CardHeader>
          <CardContent className="flex flex-wrap items-center justify-between gap-4">
            <div className="space-y-1">
              <p className="text-sm font-medium text-neutral-900">
                {user?.role === 'student' ? user.pseudonymId : user?.name || user?.email}
              </p>
              <p className="text-xs text-neutral-500">
                {user?.role === 'student'
                  ? 'Student account · Zero email or real name stored'
                  : `Email: ${user?.email}`}
              </p>
            </div>
            <Badge variant="outline" className="uppercase tracking-wide">
              {user?.role}
            </Badge>
          </CardContent>
        </Card>

        {/* Export / Softcopy Progress Report (Art. 20) */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <FileSpreadsheet className="h-4 w-4" />
              Data Export (GDPR Article 20)
            </CardTitle>
            <CardDescription>
              View and print an interactive softcopy progress report with class graphs, assignment completion rates, and pseudonymized student records.
            </CardDescription>
          </CardHeader>
          <CardContent className="flex flex-wrap gap-2">
            <Button onClick={handleViewProgress} disabled={loadingReport}>
              <BarChart3 className="h-4 w-4" />
              {loadingReport && !reportOpen ? 'Loading Report...' : 'View Progress'}
            </Button>
            <Button variant="outline" onClick={handlePrintReport} disabled={loadingReport}>
              <Printer className="h-4 w-4" />
              Print / Save as PDF
            </Button>
          </CardContent>
        </Card>

        {/* Right to Erasure (Art. 17) */}
        <Card className="border-red-100">
          <CardHeader>
            <CardTitle className="flex items-center gap-2 text-red-700">
              <Trash2 className="h-4 w-4" />
              Right to Erasure (GDPR Article 17)
            </CardTitle>
            <CardDescription>
              Permanently hard-deletes your account, handwriting strokes, revision logs, AI hints, and learning profile from MongoDB. This action cannot be undone.
            </CardDescription>
          </CardHeader>
          <CardContent>
            <Button variant="destructive" onClick={() => setEraseOpen(true)}>
              <Trash2 className="h-4 w-4" />
              Permanently Erase My Data
            </Button>
          </CardContent>
        </Card>

        <ConfirmDialog
          open={eraseOpen}
          onOpenChange={setEraseOpen}
          title="Permanently erase all data?"
          description="This performs a hard delete across users, writingSessions, aiInteractions, and learningProfiles. You will be signed out immediately and data cannot be recovered."
          confirmLabel="Yes, permanently erase"
          loading={erasing}
          onConfirm={handleErase}
        />
      </div>

      <ProgressReportView
        open={reportOpen}
        loading={loadingReport}
        report={reportData}
        onClose={() => setReportOpen(false)}
        onPrint={() => window.print()}
      />
    </>
  );
}
