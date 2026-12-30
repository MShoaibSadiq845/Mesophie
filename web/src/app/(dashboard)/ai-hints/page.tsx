'use client';

import React, { useEffect, useState } from 'react';
import { toast } from 'sonner';
import { Sparkles } from 'lucide-react';
import { api } from '@/lib/api';
import { useDataCacheStore } from '@/store/data-cache-store';
import { Card } from '@/components/ui/card';
import { ConfirmDialog } from '@/components/ui/confirm-dialog';
import { DataLoadingState } from '@/components/ui/data-loading-state';
import { ErrorState } from '@/components/ui/error-state';
import { AiHintCard } from '@/components/ai-tutor/ai-hint-card';

export default function AiHintsPage() {
  const { aiHints: aiHintsCache, setAiHintsCache } = useDataCacheStore();
  const [hints, setHints] = useState<any[]>(() => aiHintsCache?.data ?? []);
  const [loading, setLoading] = useState(() => !aiHintsCache);
  const [error, setError] = useState(false);
  const [deleteTarget, setDeleteTarget] = useState<any | null>(null);
  const [deleting, setDeleting] = useState(false);

  const load = async () => {
    const hasCache = Boolean(useDataCacheStore.getState().aiHints);
    if (!hasCache) setLoading(true);
    setError(false);
    try {
      const { data } = await api.get('/ai-tutor');
      setHints(data);
      setAiHintsCache(data);
    } catch {
      if (!hasCache) setError(true);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    load();
  }, []);

  const handleDelete = async () => {
    if (!deleteTarget) return;
    setDeleting(true);
    try {
      await api.delete(`/ai-tutor/${deleteTarget.id}`);
      toast.success('AI hint deleted.');
      setDeleteTarget(null);
      load();
    } catch {
      toast.error('Could not delete AI hint.');
    } finally {
      setDeleting(false);
    }
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-semibold tracking-tight text-[#1C2420]">AI Hints</h1>
        <p className="text-sm text-[#5C6660] mt-0.5">
          History of Socratic guiding questions saved during writing sessions. PII is scrubbed before every AI request.
        </p>
      </div>

      {error ? (
        <ErrorState
          title="Could not load AI hints"
          description="Check that the Mesophia API server is running and try again."
          onRetry={load}
        />
      ) : loading ? (
        <DataLoadingState message="Loading AI hints..." rows={4} />
      ) : hints.length === 0 ? (
        <Card className="p-12 text-center">
          <div className="mx-auto mb-3 flex h-12 w-12 items-center justify-center rounded-2xl bg-[#ECE6D9] text-[#0F3D2E]">
            <Sparkles className="h-6 w-6" />
          </div>
          <p className="text-sm font-semibold text-[#1C2420]">No AI hints requested yet</p>
          <p className="text-xs text-[#5C6660] mt-1">
            Open the Writing Canvas and click &quot;Need a Hint?&quot; to get Socratic guiding questions.
          </p>
        </Card>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
          {hints.map((h) => (
            <AiHintCard
              key={h.id}
              hint={h}
              showSessionTitle
              onDelete={(item) => setDeleteTarget(item)}
            />
          ))}
        </div>
      )}

      <ConfirmDialog
        open={!!deleteTarget}
        onOpenChange={(o) => !o && setDeleteTarget(null)}
        title="Delete AI Hint?"
        description="This removes the saved Socratic hint from the database."
        confirmLabel="Delete"
        loading={deleting}
        onConfirm={handleDelete}
      />
    </div>
  );
}
