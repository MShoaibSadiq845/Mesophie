'use client';

import React, { useCallback, useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { toast } from 'sonner';
import {
  AlarmClock,
  PenTool,
  Pencil,
  Trash2,
  Globe,
  CalendarClock,
  CheckCircle2,
  RefreshCw,
} from 'lucide-react';
import { api } from '@/lib/api';
import { useAuthStore } from '@/store/auth-store';
import { useDataCacheStore } from '@/store/data-cache-store';
import { assignmentFormSchema, type AssignmentFormValues } from '@/lib/schemas';
import { Card } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input, Textarea } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Badge } from '@/components/ui/badge';
import { FieldError } from '@/components/ui/field-error';
import { DataLoadingState } from '@/components/ui/data-loading-state';
import { ErrorState } from '@/components/ui/error-state';
import { ConfirmDialog } from '@/components/ui/confirm-dialog';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import {
  formatCountdown,
  formatDateTime,
  getNowDateTimeLocalMin,
  toDateTimeLocalInputValue,
} from '@/lib/utils';

export default function DueSoonPage() {
  const router = useRouter();
  const { user } = useAuthStore();
  const isTeacher = user?.role === 'teacher' || user?.role === 'admin';
  const {
    dueSoon: dueSoonCache,
    classrooms: classroomsCache,
    setDueSoonCache,
    setClassroomsCache,
  } = useDataCacheStore();

  const [items, setItems] = useState<any[]>(() => dueSoonCache?.data ?? []);
  const [classrooms, setClassrooms] = useState<any[]>(() => classroomsCache?.data ?? []);
  const [loading, setLoading] = useState(() => !dueSoonCache);
  const [error, setError] = useState(false);
  const [nowMs, setNowMs] = useState(() => Date.now());

  const [editing, setEditing] = useState<any | null>(null);
  const [dialogOpen, setDialogOpen] = useState(false);
  const [deleteTarget, setDeleteTarget] = useState<any | null>(null);
  const [deleting, setDeleting] = useState(false);
  const [openingId, setOpeningId] = useState<string | null>(null);

  const form = useForm<AssignmentFormValues>({
    resolver: zodResolver(assignmentFormSchema),
    mode: 'onTouched',
    defaultValues: {
      classroomId: '',
      title: '',
      subject: 'Critical Thinking',
      language: 'English',
      targetWordCount: 350,
      instructions: '',
      dueDate: '',
    },
  });

  const load = useCallback(async (silent = false) => {
    const hasCache = Boolean(useDataCacheStore.getState().dueSoon);
    if (!silent && !hasCache) setLoading(true);
    setError(false);
    try {
      const [dueRes, clsRes] = await Promise.all([
        api.get('/assignments/due-soon'),
        api.get('/classrooms'),
      ]);
      setItems(dueRes.data);
      setClassrooms(clsRes.data);
      setDueSoonCache(dueRes.data);
      setClassroomsCache(clsRes.data);
    } catch {
      if (!silent && !hasCache) setError(true);
    } finally {
      if (!silent) setLoading(false);
    }
  }, [setDueSoonCache, setClassroomsCache]);

  useEffect(() => {
    load();
    const refreshTimer = setInterval(() => load(true), 60000);
    const tickTimer = setInterval(() => setNowMs(Date.now()), 1000);
    return () => {
      clearInterval(refreshTimer);
      clearInterval(tickTimer);
    };
  }, [load]);

  const notifySidebar = () => {
    window.dispatchEvent(new Event('mesophia:assignments-changed'));
  };

  const openEdit = (a: any) => {
    setEditing(a);
    form.reset({
      classroomId: a.classroomId?._id || a.classroomId || '',
      title: a.title,
      subject: a.subject || 'Critical Thinking',
      language: a.language || 'English',
      targetWordCount: a.targetWordCount || 300,
      instructions: a.instructions || '',
      dueDate: toDateTimeLocalInputValue(a.dueDate),
    });
    setDialogOpen(true);
  };

  const onSaveEdit = async (values: AssignmentFormValues) => {
    if (!editing) return;
    try {
      await api.patch(`/assignments/${editing.id}`, {
        ...values,
        dueDate: values.dueDate ? new Date(values.dueDate).toISOString() : undefined,
      });
      toast.success('Assignment deadline updated.');
      setDialogOpen(false);
      await load(true);
      notifySidebar();
    } catch (err: any) {
      toast.error(err.response?.data?.message || 'Could not update assignment.');
    }
  };

  const handleStartWriting = async (assignmentId: string) => {
    setOpeningId(assignmentId);
    try {
      const { data } = await api.post('/sessions', { assignmentId });
      router.push(`/write/${data.id}`);
    } catch {
      toast.error('Could not open writing canvas.');
      setOpeningId(null);
    }
  };

  const handleDelete = async () => {
    if (!deleteTarget) return;
    setDeleting(true);
    try {
      await api.delete(`/assignments/${deleteTarget.id}`);
      toast.success('Assignment deleted.');
      setDeleteTarget(null);
      await load(true);
      notifySidebar();
    } catch (err: any) {
      toast.error(err.response?.data?.message || 'Delete failed.');
    } finally {
      setDeleting(false);
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <div className="inline-flex items-center gap-1.5 rounded-full border border-[#C89D3C]/40 bg-[#C89D3C]/12 px-2.5 py-0.5 text-[11px] font-semibold text-[#0F3D2E] mb-2">
            <AlarmClock className="h-3.5 w-3.5 text-[#C89D3C]" />
            Next 2 Hours Window
          </div>
          <h1 className="text-2xl font-semibold tracking-tight text-[#1C2420]">Due Soon</h1>
          <p className="text-sm text-[#5C6660] mt-0.5">
            Assignments with less than 2 hours remaining. Auto-refreshes every minute.
          </p>
        </div>
        <Button variant="outline" size="sm" onClick={() => load()}>
          <RefreshCw className="h-3.5 w-3.5" />
          Refresh
        </Button>
      </div>

      {error ? (
        <ErrorState
          title="Could not load urgent assignments"
          description="Check that the Mesophia API server is running and try again."
          onRetry={() => load()}
        />
      ) : loading ? (
        <DataLoadingState message="Checking upcoming deadlines..." rows={5} />
      ) : items.length === 0 ? (
        <Card className="p-12 text-center">
          <div className="mx-auto mb-3 flex h-12 w-12 items-center justify-center rounded-2xl bg-[#ECE6D9] text-[#0F3D2E]">
            <CheckCircle2 className="h-6 w-6" />
          </div>
          <p className="text-sm font-semibold text-[#1C2420]">All caught up!</p>
          <p className="text-xs text-[#5C6660] mt-1 max-w-sm mx-auto">
            No assignments are due within the next 2 hours. Upcoming deadlines appear here automatically.
          </p>
          <Button variant="outline" size="sm" className="mt-4" onClick={() => router.push('/assignments')}>
            View All Assignments
          </Button>
        </Card>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
          {items.map((a) => (
            <Card key={a.id} className="p-5 flex flex-col justify-between gap-4 border-[#C89D3C]/45">
              <div>
                <div className="flex items-start justify-between gap-3">
                  <div className="space-y-1.5">
                    <div className="flex flex-wrap items-center gap-2">
                      <Badge variant="gold" className="gap-1 font-semibold">
                        <AlarmClock className="h-3 w-3" />
                        {formatCountdown(a.dueDate, nowMs)}
                      </Badge>
                      <Badge variant="outline">{a.subject}</Badge>
                      <Badge variant="secondary" className="gap-1">
                        <Globe className="h-3 w-3" /> {a.language}
                      </Badge>
                    </div>
                    <h2 className="text-base font-semibold text-[#1C2420] pt-1">{a.title}</h2>
                  </div>

                  {isTeacher && (
                    <div className="flex items-center gap-1 shrink-0">
                      <Button variant="ghost" size="icon" onClick={() => openEdit(a)} title="Edit assignment">
                        <Pencil className="h-4 w-4" />
                      </Button>
                      <Button variant="ghost" size="icon" onClick={() => setDeleteTarget(a)} title="Delete assignment">
                        <Trash2 className="h-4 w-4 text-[#5C6660] hover:text-red-700" />
                      </Button>
                    </div>
                  )}
                </div>

                <p className="mt-2 text-xs leading-relaxed text-[#5C6660] line-clamp-2">
                  {a.instructions}
                </p>
              </div>

              <div className="flex flex-wrap items-center justify-between gap-3 border-t border-[#DDD5C5]/70 pt-3">
                <div className="flex flex-wrap items-center gap-3 text-xs text-[#5C6660]">
                  <span>{a.targetWordCount} words</span>
                  <span className="inline-flex items-center gap-1 font-medium text-[#1C2420]">
                    <CalendarClock className="h-3.5 w-3.5 text-[#C89D3C]" />
                    {formatDateTime(a.dueDate)}
                  </span>
                </div>
                <Button
                  size="sm"
                  loading={openingId === a.id}
                  loadingText="Opening..."
                  onClick={() => handleStartWriting(a.id)}
                >
                  <PenTool className="h-3.5 w-3.5" />
                  {user?.role === 'student' ? 'Write Now' : 'Open Canvas'}
                </Button>
              </div>
            </Card>
          ))}
        </div>
      )}

      <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
        <DialogContent className="max-w-xl">
          <DialogHeader>
            <DialogTitle>Edit Assignment Deadline</DialogTitle>
            <DialogDescription>
              Update the prompt or extend the deadline (must be present or future).
            </DialogDescription>
          </DialogHeader>
          <form onSubmit={form.handleSubmit(onSaveEdit)} noValidate className="space-y-4">
            <div className="space-y-1">
              <Label>Classroom</Label>
              <select
                {...form.register('classroomId')}
                className="flex h-10 w-full rounded-xl border border-[#D8D0C0] bg-[#F7F4EE] px-3 text-sm text-[#1C2420]"
              >
                {classrooms.map((c) => (
                  <option key={c.id} value={c.id}>
                    {c.name} ({c.joinCode})
                  </option>
                ))}
              </select>
            </div>
            <div className="space-y-1">
              <Label>Title</Label>
              <Input {...form.register('title')} />
              <FieldError message={form.formState.errors.title?.message} />
            </div>
            <div className="space-y-1">
              <Label>Due Date &amp; Time</Label>
              <Input
                type="datetime-local"
                min={getNowDateTimeLocalMin()}
                {...form.register('dueDate')}
              />
              <FieldError message={form.formState.errors.dueDate?.message} />
            </div>
            <div className="space-y-1">
              <Label>Instructions</Label>
              <Textarea {...form.register('instructions')} />
              <FieldError message={form.formState.errors.instructions?.message} />
            </div>
            <div className="flex justify-end gap-2 pt-2">
              <Button type="button" variant="outline" onClick={() => setDialogOpen(false)}>
                Cancel
              </Button>
              <Button type="submit" disabled={form.formState.isSubmitting}>
                {form.formState.isSubmitting ? 'Saving...' : 'Save Changes'}
              </Button>
            </div>
          </form>
        </DialogContent>
      </Dialog>

      <ConfirmDialog
        open={!!deleteTarget}
        onOpenChange={(o) => !o && setDeleteTarget(null)}
        title={`Delete "${deleteTarget?.title}"?`}
        description="Are you sure you want to delete this assignment?"
        confirmLabel="Delete"
        loading={deleting}
        onConfirm={handleDelete}
      />
    </div>
  );
}
