'use client';

import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { PenTool, ArrowRight, FileText } from 'lucide-react';
import { toast } from 'sonner';
import { api } from '@/lib/api';
import { Card } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { DataLoadingState } from '@/components/ui/data-loading-state';

export default function WriteIndexPage() {
  const router = useRouter();
  const [sessions, setSessions] = useState<any[]>([]);
  const [assignments, setAssignments] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [openingId, setOpeningId] = useState<string | null>(null);

  useEffect(() => {
    Promise.all([api.get('/sessions'), api.get('/assignments')])
      .then(([sRes, aRes]) => {
        setSessions(sRes.data);
        setAssignments(aRes.data);
      })
      .finally(() => setLoading(false));
  }, []);

  const startFromAssignment = async (assignmentId: string) => {
    setOpeningId(assignmentId);
    try {
      const { data } = await api.post('/sessions', { assignmentId });
      router.push(`/write/${data.id}`);
    } catch {
      toast.error('Could not open writing canvas.');
      setOpeningId(null);
    }
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-semibold tracking-tight text-neutral-900">Writing Canvas</h1>
        <p className="text-sm text-neutral-500 mt-0.5">
          Choose an existing draft to resume or start a new essay on the iPad-optimized canvas.
        </p>
      </div>

      {loading ? (
        <DataLoadingState message="Loading writing canvas..." rows={5} />
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <div className="space-y-3">
            <h2 className="text-sm font-semibold text-neutral-900">Resume Recent Drafts</h2>
            {sessions.length === 0 ? (
              <Card className="p-6 text-xs text-neutral-500">No drafts yet. Start an assignment on the right.</Card>
            ) : (
              sessions.map((s) => (
                <Link key={s.id} href={`/write/${s.id}`} className="block">
                  <Card className="p-4 flex items-center justify-between gap-3 hover:border-neutral-300 transition-colors">
                    <div className="min-w-0">
                      <p className="text-sm font-semibold text-neutral-900 truncate">
                        {s.assignmentId?.title || 'Essay Draft'}
                      </p>
                      <p className="text-xs text-neutral-500 mt-0.5">
                        {s.wordCount} words · {s.rawInkData?.length || 0} strokes
                      </p>
                    </div>
                    <Badge variant={s.status === 'submitted' ? 'default' : 'secondary'}>{s.status}</Badge>
                  </Card>
                </Link>
              ))
            )}
          </div>

          <div className="space-y-3">
            <h2 className="text-sm font-semibold text-neutral-900">Start From Assignment</h2>
            {assignments.length === 0 ? (
              <Card className="p-6 text-xs text-neutral-500">No assignments available yet.</Card>
            ) : (
              assignments.map((a) => (
                <Card key={a.id} className="p-4 flex items-center justify-between gap-3">
                  <div className="min-w-0 flex items-center gap-3">
                    <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-neutral-100 shrink-0">
                      <FileText className="h-4 w-4" />
                    </div>
                    <div className="min-w-0">
                      <p className="text-sm font-medium text-neutral-900 truncate">{a.title}</p>
                      <p className="text-xs text-neutral-500">{a.language} · {a.targetWordCount} words</p>
                    </div>
                  </div>
                  <Button
                    size="sm"
                    loading={openingId === a.id}
                    loadingText="Opening..."
                    onClick={() => startFromAssignment(a.id)}
                  >
                    <PenTool className="h-3.5 w-3.5" />
                    Open
                    <ArrowRight className="h-3.5 w-3.5" />
                  </Button>
                </Card>
              ))
            )}
          </div>
        </div>
      )}
    </div>
  );
}
