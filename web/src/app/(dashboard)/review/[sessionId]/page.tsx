'use client';

import React, { useEffect, useState } from 'react';
import { useParams, useRouter } from 'next/navigation';
import { ArrowLeft, Play, Pause, Clock, FileText, Sparkles, PenTool } from 'lucide-react';
import { api } from '@/lib/api';
import { Card } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { DataLoadingState } from '@/components/ui/data-loading-state';

export default function ReplayReviewPage() {
  const { sessionId } = useParams<{ sessionId: string }>();
  const router = useRouter();
  const [session, setSession] = useState<any>(null);
  const [hints, setHints] = useState<any[]>([]);
  const [index, setIndex] = useState(0);
  const [playing, setPlaying] = useState(false);

  useEffect(() => {
    Promise.all([api.get(`/sessions/${sessionId}`), api.get(`/ai-tutor/${sessionId}`)]).then(
      ([sRes, hRes]) => {
        setSession(sRes.data);
        setHints(hRes.data || []);
        const histLen = sRes.data?.revisionHistory?.length || 1;
        setIndex(Math.max(0, histLen - 1));
      },
    );
  }, [sessionId]);

  const history: any[] = session?.revisionHistory || [];

  useEffect(() => {
    if (!playing || history.length <= 1) return;
    const timer = setInterval(() => {
      setIndex((prev) => {
        if (prev >= history.length - 1) {
          setPlaying(false);
          return prev;
        }
        return prev + 1;
      });
    }, 1000);
    return () => clearInterval(timer);
  }, [playing, history.length]);

  const currentEvent = history[index] || {
    action: 'text_updated',
    textSnapshot: session?.currentText || '',
    pauseDuration: 0,
    timestamp: Date.now(),
    note: 'Current snapshot',
  };

  if (!session) {
    return <DataLoadingState message="Loading writing replay..." rows={6} />;
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-3">
          <Button variant="ghost" size="icon" onClick={() => router.back()}>
            <ArrowLeft className="h-4 w-4" />
          </Button>
          <div>
            <h1 className="text-xl font-semibold tracking-tight text-neutral-900">
              Writing Process Replay
            </h1>
            <p className="text-xs text-neutral-500">
              {session?.assignmentId?.title || 'Essay'} ·{' '}
              {session?.studentId?.pseudonymId || session?.studentId?.name || 'Student'}
            </p>
          </div>
        </div>
        <Badge variant={session?.status === 'submitted' ? 'default' : 'secondary'}>
          {session?.status || 'draft'}
        </Badge>
      </div>

      {/* Metrics Row */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <Card className="p-4">
          <p className="text-xs text-neutral-500 inline-flex items-center gap-1">
            <FileText className="h-3.5 w-3.5" /> Words
          </p>
          <p className="mt-1.5 text-xl font-semibold">{session?.wordCount || 0}</p>
        </Card>
        <Card className="p-4">
          <p className="text-xs text-neutral-500 inline-flex items-center gap-1">
            <PenTool className="h-3.5 w-3.5" /> Strokes
          </p>
          <p className="mt-1.5 text-xl font-semibold">{session?.rawInkData?.length || 0}</p>
        </Card>
        <Card className="p-4">
          <p className="text-xs text-neutral-500 inline-flex items-center gap-1">
            <Clock className="h-3.5 w-3.5" /> Total Pauses
          </p>
          <p className="mt-1.5 text-xl font-semibold">
            {((session?.totalPauseMs || 0) / 1000).toFixed(1)}s
          </p>
        </Card>
        <Card className="p-4">
          <p className="text-xs text-neutral-500 inline-flex items-center gap-1">
            <Sparkles className="h-3.5 w-3.5" /> AI Hints
          </p>
          <p className="mt-1.5 text-xl font-semibold">{hints.length}</p>
        </Card>
      </div>

      {/* Interactive Timeline Slider */}
      <Card className="p-5 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <p className="text-sm font-semibold text-neutral-900">
              Revision Timeline ({history.length === 0 ? 0 : index + 1} / {history.length})
            </p>
            <p className="text-xs text-neutral-500 mt-0.5">
              Action: <strong className="text-neutral-800">{currentEvent.action}</strong>
              {currentEvent.pauseDuration > 0 &&
                ` · Pause: ${(currentEvent.pauseDuration / 1000).toFixed(1)}s`}
              {currentEvent.note ? ` · ${currentEvent.note}` : ''}
            </p>
          </div>
          <Button
            size="sm"
            variant="outline"
            onClick={() => {
              if (index >= history.length - 1) setIndex(0);
              setPlaying((p) => !p);
            }}
            disabled={history.length <= 1}
          >
            {playing ? <Pause className="h-3.5 w-3.5" /> : <Play className="h-3.5 w-3.5" />}
            {playing ? 'Pause' : 'Play Replay'}
          </Button>
        </div>

        <input
          type="range"
          min={0}
          max={Math.max(0, history.length - 1)}
          value={index}
          onChange={(e) => {
            setPlaying(false);
            setIndex(Number(e.target.value));
          }}
          className="w-full accent-neutral-900"
        />

        <div className="rounded-xl border border-neutral-100 bg-neutral-50 p-5 min-h-[220px]">
          <p className="text-sm leading-7 text-neutral-800 whitespace-pre-wrap">
            {currentEvent.textSnapshot || '(Empty draft at this moment)'}
          </p>
        </div>
      </Card>

      {/* AI Hints requested in this session */}
      <Card className="p-5 space-y-3">
        <h2 className="text-sm font-semibold text-neutral-900">AI Hints Requested During Session</h2>
        {hints.length === 0 ? (
          <p className="text-xs text-neutral-500">No hints were requested during this writing session.</p>
        ) : (
          <div className="space-y-2.5">
            {hints.map((h) => (
              <div key={h.id} className="rounded-xl border border-neutral-100 bg-neutral-50 p-3.5 text-xs space-y-1">
                <Badge variant="outline">{h.aiHintResponse?.focusArea || 'Socratic Hint'}</Badge>
                <p className="text-neutral-800 pt-1">
                  {(h.aiHintResponse?.guidingQuestions || []).join(' ')}
                </p>
              </div>
            ))}
          </div>
        )}
      </Card>
    </div>
  );
}
