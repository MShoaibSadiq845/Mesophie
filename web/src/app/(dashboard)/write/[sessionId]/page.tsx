'use client';

import React, { useCallback, useEffect, useRef, useState } from 'react';
import { useParams, useRouter } from 'next/navigation';
import { toast } from 'sonner';
import getStroke from 'perfect-freehand';
import {
  PenTool,
  Eraser,
  Undo2,
  Redo2,
  Sparkles,
  Keyboard,
  ScanText,
  Send,
  Check,
  Loader2,
  ShieldCheck,
  ArrowLeft,
  X,
  ChevronDown,
  ChevronUp,
} from 'lucide-react';
import { api } from '@/lib/api';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Card } from '@/components/ui/card';
import { ConfirmDialog } from '@/components/ui/confirm-dialog';
import { DataLoadingState } from '@/components/ui/data-loading-state';
import { AiHintCard } from '@/components/ai-tutor/ai-hint-card';

interface Point {
  x: number;
  y: number;
  pressure: number;
  t: number;
}

interface Stroke {
  id: string;
  tool: 'pen' | 'eraser';
  color: string;
  size: number;
  points: Point[];
  createdAt: number;
}

function getSvgPathFromStroke(stroke: number[][]) {
  if (!stroke.length) return '';
  const d = stroke.reduce(
    (acc, [x0, y0], i, arr) => {
      const [x1, y1] = arr[(i + 1) % arr.length];
      acc.push(x0, y0, (x0 + x1) / 2, (y0 + y1) / 2);
      return acc;
    },
    ['M', ...stroke[0], 'Q'] as (string | number)[],
  );
  d.push('Z');
  return d.join(' ');
}

export default function WritingWorkspacePage() {
  const { sessionId } = useParams<{ sessionId: string }>();
  const router = useRouter();

  const [session, setSession] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [mode, setMode] = useState<'draw' | 'type'>('draw');
  const [tool, setTool] = useState<'pen' | 'eraser'>('pen');
  const [strokes, setStrokes] = useState<Stroke[]>([]);
  const [redoStack, setRedoStack] = useState<Stroke[]>([]);
  const [activeStroke, setActiveStroke] = useState<Stroke | null>(null);
  const [text, setText] = useState('');
  const [ocrPreview, setOcrPreview] = useState('');
  const [ocrProvider, setOcrProvider] = useState<string>('');
  const [ocrExpanded, setOcrExpanded] = useState(true);
  const [saveState, setSaveState] = useState<'saved' | 'saving' | 'dirty'>('saved');

  // Tracking process metrics
  const lastActivityRef = useRef<number>(Date.now());
  const pendingRevisionsRef = useRef<any[]>([]);
  const deletionCountRef = useRef<number>(0);
  const totalPauseRef = useRef<number>(0);

  // AI Hint Sidebar
  const [hintOpen, setHintOpen] = useState(true);
  const [hints, setHints] = useState<any[]>([]);
  const [hintLoading, setHintLoading] = useState(false);
  const [highlightedHintId, setHighlightedHintId] = useState<string | null>(null);
  const [ocrLoading, setOcrLoading] = useState(false);
  const [submitOpen, setSubmitOpen] = useState(false);

  const svgRef = useRef<SVGSVGElement | null>(null);
  const hintPanelRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    Promise.all([api.get(`/sessions/${sessionId}`), api.get(`/ai-tutor/${sessionId}`)])
      .then(([sRes, hRes]) => {
        const s = sRes.data;
        setSession(s);
        setText(s.currentText || '');
        setOcrPreview(s.ocrText || '');
        setStrokes(Array.isArray(s.rawInkData) ? s.rawInkData : []);
        deletionCountRef.current = s.deletionCount || 0;
        totalPauseRef.current = s.totalPauseMs || 0;
        setHints(hRes.data || []);
        if (!s.rawInkData?.length && s.currentText) {
          setMode('type');
        }
      })
      .catch(() => {
        toast.error('Could not load writing session.');
      })
      .finally(() => setLoading(false));
  }, [sessionId]);

  const flushSave = useCallback(
    async (overrideStatus?: 'draft' | 'submitted') => {
      if (!sessionId) return;
      setSaveState('saving');
      const revs = [...pendingRevisionsRef.current];
      pendingRevisionsRef.current = [];
      try {
        const { data } = await api.patch(`/sessions/${sessionId}`, {
          currentText: text,
          ocrText: ocrPreview,
          rawInkData: strokes,
          newRevisions: revs,
          totalPauseMs: totalPauseRef.current,
          deletionCount: deletionCountRef.current,
          status: overrideStatus,
        });
        setSession((prev: any) =>
          prev ? { ...prev, status: data.status, wordCount: data.wordCount } : prev,
        );
        setSaveState('saved');
      } catch {
        setSaveState('dirty');
      }
    },
    [sessionId, text, ocrPreview, strokes],
  );

  // Autosave every 4 seconds when dirty
  useEffect(() => {
    if (saveState !== 'dirty') return;
    const timer = setTimeout(() => {
      flushSave();
    }, 4000);
    return () => clearTimeout(timer);
  }, [saveState, flushSave]);

  const recordPauseIfNeeded = () => {
    const now = Date.now();
    const gap = now - lastActivityRef.current;
    lastActivityRef.current = now;
    if (gap > 5000) {
      totalPauseRef.current += gap;
      pendingRevisionsRef.current.push({
        timestamp: now,
        action: 'pause_detected',
        textSnapshot: text,
        pauseDuration: gap,
        strokeCount: strokes.length,
        note: `Pause of ${(gap / 1000).toFixed(1)}s`,
      });
    }
    return gap;
  };

  const getPointerPoint = (e: React.PointerEvent<SVGSVGElement>): Point => {
    const rect = svgRef.current!.getBoundingClientRect();
    return {
      x: e.clientX - rect.left,
      y: e.clientY - rect.top,
      pressure: e.pressure && e.pressure > 0 ? e.pressure : 0.5,
      t: Date.now(),
    };
  };

  const handlePointerDown = (e: React.PointerEvent<SVGSVGElement>) => {
    if (mode !== 'draw') return;
    e.currentTarget.setPointerCapture(e.pointerId);
    recordPauseIfNeeded();
    const p = getPointerPoint(e);
    setActiveStroke({
      id: `${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
      tool,
      color: tool === 'eraser' ? '#FBF9F5' : '#0F3D2E',
      size: tool === 'eraser' ? 22 : 3.2,
      points: [p],
      createdAt: Date.now(),
    });
  };

  const handlePointerMove = (e: React.PointerEvent<SVGSVGElement>) => {
    if (!activeStroke || mode !== 'draw') return;
    const p = getPointerPoint(e);
    setActiveStroke((prev) => (prev ? { ...prev, points: [...prev.points, p] } : null));
  };

  const handlePointerUp = () => {
    if (!activeStroke) return;
    const finished = activeStroke;
    setActiveStroke(null);
    setStrokes((prev) => [...prev, finished]);
    setRedoStack([]);
    if (finished.tool === 'eraser') deletionCountRef.current += 1;
    pendingRevisionsRef.current.push({
      timestamp: Date.now(),
      action: finished.tool === 'eraser' ? 'stroke_erased' : 'stroke_added',
      textSnapshot: text,
      pauseDuration: 0,
      strokeCount: strokes.length + 1,
    });
    setSaveState('dirty');
  };

  const handleUndo = () => {
    if (strokes.length === 0) return;
    const last = strokes[strokes.length - 1];
    setStrokes((prev) => prev.slice(0, -1));
    setRedoStack((prev) => [last, ...prev]);
    deletionCountRef.current += 1;
    setSaveState('dirty');
  };

  const handleRedo = () => {
    if (redoStack.length === 0) return;
    const [first, ...rest] = redoStack;
    setStrokes((prev) => [...prev, first]);
    setRedoStack(rest);
    setSaveState('dirty');
  };

  const handleTextChange = (val: string) => {
    const gap = recordPauseIfNeeded();
    if (val.length < text.length) {
      deletionCountRef.current += 1;
    }
    setText(val);
    pendingRevisionsRef.current.push({
      timestamp: Date.now(),
      action: 'text_updated',
      textSnapshot: val,
      pauseDuration: gap > 4000 ? gap : 0,
      strokeCount: strokes.length,
    });
    setSaveState('dirty');
  };

  const exportStrokesToPngBase64 = (): string => {
    const rect = svgRef.current?.getBoundingClientRect();
    const width = Math.max(800, Math.round(rect?.width || 900));
    const height = Math.max(480, Math.round(rect?.height || 520));
    const canvas = document.createElement('canvas');
    canvas.width = width;
    canvas.height = height;
    const ctx = canvas.getContext('2d');
    if (!ctx) return '';

    // High-contrast white background + dark ink for accurate OCR
    ctx.fillStyle = '#FFFFFF';
    ctx.fillRect(0, 0, width, height);

    for (const s of strokes) {
      const outline = getStroke(
        s.points.map((p) => [p.x, p.y, p.pressure]),
        { size: s.size, thinning: 0.45, smoothing: 0.5, streamline: 0.5 },
      );
      const pathStr = getSvgPathFromStroke(outline);
      if (!pathStr) continue;
      ctx.fillStyle = s.tool === 'eraser' ? '#FFFFFF' : '#111111';
      ctx.fill(new Path2D(pathStr));
    }

    return canvas.toDataURL('image/png');
  };

  const handleConvertOcr = async () => {
    if (strokes.length === 0) {
      toast.info('Write something on the canvas first before converting to text.');
      return;
    }
    setOcrLoading(true);
    try {
      const imageBase64 = exportStrokesToPngBase64();
      const { data } = await api.post(`/sessions/${sessionId}/ocr`, {
        strokes,
        imageBase64,
        language: session?.assignmentId?.language || 'English',
      });
      const converted = (data?.text || '').trim();
      if (!converted) {
        toast.error('No legible handwriting was detected. Please try writing more clearly.');
        return;
      }

      const nextText = text.trim() ? `${text.trim()}\n\n${converted}` : converted;
      setText(nextText);
      setOcrPreview(converted);
      setOcrProvider(data.provider || 'openai-vision');
      setOcrExpanded(true);
      setMode('type');

      pendingRevisionsRef.current.push({
        timestamp: Date.now(),
        action: 'ocr_converted',
        textSnapshot: nextText,
        pauseDuration: 0,
        strokeCount: strokes.length,
        note: `OCR via ${data.provider}`,
      });
      setSaveState('dirty');
      toast.success('Handwriting converted to text!');
    } catch (err: any) {
      toast.error(err.response?.data?.message || 'OCR conversion failed. Please try again.');
    } finally {
      setOcrLoading(false);
    }
  };

  const handleUseOcrText = () => {
    if (!ocrPreview.trim()) return;
    setText(ocrPreview);
    setMode('type');
    setSaveState('dirty');
    toast.success('Recognized text moved to editor.');
  };

  const handleRequestHint = async () => {
    setHintOpen(true);
    setHintLoading(true);
    const pauseMs = Date.now() - lastActivityRef.current;
    try {
      const { data } = await api.post('/ai-tutor/hint', {
        sessionId,
        currentText: text || ocrPreview,
        pauseDurationMs: pauseMs,
      });
      setHints((prev) => [data, ...prev]);
      setHighlightedHintId(data.id);
      toast.success('New AI hint ready!');

      // Auto-scroll to the hint panel smoothly
      setTimeout(() => {
        hintPanelRef.current?.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
        hintPanelRef.current?.scrollTo({ top: 0, behavior: 'smooth' });
      }, 100);

      // Gently fade highlight ring after 3.5 seconds
      setTimeout(() => {
        setHighlightedHintId((curr) => (curr === data.id ? null : curr));
      }, 3500);
    } catch {
      toast.error('Could not generate AI hint.');
    } finally {
      setHintLoading(false);
    }
  };

  const handleSubmitEssay = async () => {
    await flushSave('submitted');
    setSubmitOpen(false);
    toast.success('Essay submitted! View your writing analytics.');
    router.push('/progress');
  };

  const wordCount = text.trim() ? text.trim().split(/\s+/).length : 0;
  const targetWords = session?.assignmentId?.targetWordCount || 300;

  if (loading) {
    return <DataLoadingState message="Loading writing canvas..." rows={6} />;
  }

  return (
    <div className="space-y-4">
      {/* Top Bar */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-3 min-w-0">
          <Button variant="ghost" size="icon" onClick={() => router.back()}>
            <ArrowLeft className="h-4 w-4" />
          </Button>
          <div className="min-w-0">
            <h1 className="text-lg font-semibold tracking-tight text-[#1C2420] truncate">
              {session?.assignmentId?.title || 'Writing Workspace'}
            </h1>
            <div className="flex flex-wrap items-center gap-2 text-xs text-[#5C6660]">
              <span>
                {wordCount} / {targetWords} words
              </span>
              <span>·</span>
              <span>{strokes.length} strokes</span>
              <span>·</span>
              <span className="inline-flex items-center gap-1 font-medium text-[#0F3D2E]">
                {saveState === 'saving' ? (
                  <>
                    <Loader2 className="h-3 w-3 animate-spin" /> Saving...
                  </>
                ) : saveState === 'dirty' ? (
                  'Unsaved changes...'
                ) : (
                  <>
                    <Check className="h-3 w-3" /> Saved
                  </>
                )}
              </span>
            </div>
          </div>
        </div>

        <div className="flex items-center gap-2">
          <Badge variant={session?.status === 'submitted' ? 'default' : 'secondary'}>
            {session?.status === 'submitted' ? 'Submitted' : 'Draft'}
          </Badge>
          {!hintOpen && (
            <Button size="sm" variant="outline" onClick={() => setHintOpen(true)}>
              <Sparkles className="h-3.5 w-3.5 text-[#C89D3C]" />
              Hints ({hints.length})
            </Button>
          )}
          <Button size="sm" onClick={() => setSubmitOpen(true)} disabled={session?.status === 'submitted'}>
            <Send className="h-3.5 w-3.5" />
            Submit Essay
          </Button>
        </div>
      </div>

      {/* Minimalist Toolbar */}
      <Card className="p-2 flex flex-wrap items-center justify-between gap-2">
        <div className="flex flex-wrap items-center gap-1.5">
          <Button
            size="sm"
            variant={mode === 'draw' && tool === 'pen' ? 'default' : 'ghost'}
            onClick={() => {
              setMode('draw');
              setTool('pen');
            }}
          >
            <PenTool className="h-3.5 w-3.5" />
            Pen
          </Button>
          <Button
            size="sm"
            variant={mode === 'draw' && tool === 'eraser' ? 'default' : 'ghost'}
            onClick={() => {
              setMode('draw');
              setTool('eraser');
            }}
          >
            <Eraser className="h-3.5 w-3.5" />
            Eraser
          </Button>
          <Button
            size="sm"
            variant={mode === 'type' ? 'default' : 'ghost'}
            onClick={() => setMode('type')}
          >
            <Keyboard className="h-3.5 w-3.5" />
            Type
          </Button>
          <div className="h-5 w-px bg-[#DDD5C5] mx-1" />
          <Button size="sm" variant="ghost" onClick={handleUndo} disabled={strokes.length === 0}>
            <Undo2 className="h-3.5 w-3.5" />
            Undo
          </Button>
          <Button size="sm" variant="ghost" onClick={handleRedo} disabled={redoStack.length === 0}>
            <Redo2 className="h-3.5 w-3.5" />
            Redo
          </Button>
          <Button size="sm" variant="outline" onClick={handleConvertOcr} disabled={ocrLoading}>
            {ocrLoading ? (
              <Loader2 className="h-3.5 w-3.5 animate-spin" />
            ) : (
              <ScanText className="h-3.5 w-3.5" />
            )}
            {ocrLoading ? 'Converting...' : 'Convert to Text'}
          </Button>
        </div>

        <Button size="sm" onClick={handleRequestHint} disabled={hintLoading}>
          {hintLoading ? (
            <Loader2 className="h-3.5 w-3.5 animate-spin" />
          ) : (
            <Sparkles className="h-3.5 w-3.5 text-[#C89D3C]" />
          )}
          {hintLoading ? 'Thinking...' : 'Need a Hint?'}
        </Button>
      </Card>

      {/* Main Split Workspace: Canvas + Socratic AI Hint Sidebar */}
      <div className="grid grid-cols-1 xl:grid-cols-3 gap-4">
        <div className={hintOpen ? 'xl:col-span-2 space-y-3' : 'xl:col-span-3 space-y-3'}>
          {session?.assignmentId?.instructions && (
            <div className="rounded-2xl border border-[#DDD5C5] bg-[#ECE6D9]/55 px-4 py-3 text-xs text-[#5C6660]">
              <strong className="text-[#0F3D2E]">Prompt:</strong> {session.assignmentId.instructions}
            </div>
          )}

          <Card className="overflow-hidden border-[#DDD5C5]">
            {mode === 'draw' ? (
              <div className="relative h-[460px] sm:h-[520px] bg-[#FBF9F5]">
                <svg
                  ref={svgRef}
                  onPointerDown={handlePointerDown}
                  onPointerMove={handlePointerMove}
                  onPointerUp={handlePointerUp}
                  onPointerLeave={handlePointerUp}
                  className="touch-canvas h-full w-full cursor-crosshair"
                  style={{
                    backgroundImage: 'linear-gradient(to bottom, transparent 35px, #E8E1D3 36px)',
                    backgroundSize: '100% 36px',
                  }}
                >
                  {[...strokes, ...(activeStroke ? [activeStroke] : [])].map((s) => {
                    const outline = getStroke(
                      s.points.map((p) => [p.x, p.y, p.pressure]),
                      {
                        size: s.size,
                        thinning: 0.45,
                        smoothing: 0.5,
                        streamline: 0.5,
                      },
                    );
                    return <path key={s.id} d={getSvgPathFromStroke(outline)} fill={s.color} />;
                  })}
                </svg>
                {strokes.length === 0 && !activeStroke && (
                  <p className="pointer-events-none absolute top-4 left-5 text-xs text-[#5C6660]/70">
                    Write naturally with Apple Pencil, stylus, mouse, or touch — or switch to Type mode.
                  </p>
                )}
              </div>
            ) : (
              <textarea
                value={text}
                onChange={(e) => handleTextChange(e.target.value)}
                placeholder="Start drafting your essay here... Autosaves every few seconds."
                className="min-h-[460px] sm:min-h-[520px] w-full resize-none bg-[#FBF9F5] p-6 text-sm sm:text-base leading-7 text-[#1C2420] placeholder:text-[#5C6660]/60 focus:outline-none"
              />
            )}
          </Card>

          {/* Collapsible Recognized Text (MyScript) Box */}
          {ocrPreview && (
            <Card className="border-[#C89D3C]/40 bg-[#FBF9F5] overflow-hidden">
              <div className="flex flex-wrap items-center justify-between gap-2 px-4 py-3 bg-[#ECE6D9]/50 border-b border-[#DDD5C5]/70">
                <button
                  type="button"
                  onClick={() => setOcrExpanded((v) => !v)}
                  className="inline-flex items-center gap-2 text-xs font-semibold text-[#0F3D2E]"
                >
                  <ScanText className="h-4 w-4 text-[#C89D3C]" />
                  Recognized Text (MyScript)
                  {ocrProvider && (
                    <Badge variant="outline" className="text-[10px] font-normal">
                      {ocrProvider}
                    </Badge>
                  )}
                  {ocrExpanded ? (
                    <ChevronUp className="h-3.5 w-3.5 text-[#5C6660]" />
                  ) : (
                    <ChevronDown className="h-3.5 w-3.5 text-[#5C6660]" />
                  )}
                </button>
                <Button size="sm" variant="default" onClick={handleUseOcrText}>
                  Use as Current Text
                </Button>
              </div>
              {ocrExpanded && (
                <div className="p-4">
                  <p className="text-xs sm:text-sm leading-relaxed text-[#1C2420] whitespace-pre-wrap">
                    {ocrPreview}
                  </p>
                </div>
              )}
            </Card>
          )}
        </div>

        {/* Right-Side Socratic AI Hint Sidebar */}
        {hintOpen && (
          <Card
            ref={hintPanelRef}
            className="p-4 flex flex-col gap-4 h-fit max-h-[680px] overflow-y-auto border-[#DDD5C5] bg-[#F5F1E8]/65"
          >
            <div className="flex items-center justify-between border-b border-[#DDD5C5] pb-3">
              <div className="flex items-center gap-2.5">
                <div className="flex h-8 w-8 items-center justify-center rounded-xl bg-[#0F3D2E] text-[#FBF9F5]">
                  <Sparkles className="h-4 w-4 text-[#C89D3C]" />
                </div>
                <div>
                  <p className="text-sm font-semibold text-[#0F3D2E] leading-none">
                    Socratic Tutor
                  </p>
                  <p className="text-[11px] text-[#5C6660] mt-0.5">
                    Questions only — never writes for you
                  </p>
                </div>
              </div>
              <button
                onClick={() => setHintOpen(false)}
                className="rounded-lg p-1 text-[#5C6660] hover:bg-[#ECE6D9]"
                aria-label="Close AI Hint sidebar"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <div className="inline-flex items-center gap-1.5 rounded-xl border border-[#DDD5C5] bg-[#FBF9F5] px-3 py-2 text-[11px] text-[#5C6660]">
              <ShieldCheck className="h-3.5 w-3.5 shrink-0 text-[#0F3D2E]" />
              PII scrubbed automatically before AI calls
            </div>

            {hints.length === 0 ? (
              <div className="rounded-2xl border border-dashed border-[#DDD5C5] bg-[#FBF9F5] py-8 px-4 text-center space-y-2">
                <Sparkles className="mx-auto h-6 w-6 text-[#C89D3C]/80" />
                <p className="text-xs text-[#5C6660] leading-relaxed">
                  Feeling stuck? Click <strong className="text-[#0F3D2E]">&quot;Need a Hint?&quot;</strong> for 1–2 guiding questions tailored to your draft.
                </p>
              </div>
            ) : (
              <div className="space-y-3">
                {hints.map((h) => (
                  <AiHintCard
                    key={h.id}
                    hint={h}
                    isNew={highlightedHintId === h.id}
                  />
                ))}
              </div>
            )}
          </Card>
        )}
      </div>

      <ConfirmDialog
        open={submitOpen}
        onOpenChange={setSubmitOpen}
        title="Submit this essay?"
        description="Your final text, handwriting strokes, and revision process timeline will be saved and analyzed for recurring error patterns."
        confirmLabel="Submit Essay"
        destructive={false}
        onConfirm={handleSubmitEssay}
      />
    </div>
  );
}
