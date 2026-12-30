'use client';

import React, { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { toast } from 'sonner';
import { Plus, Pencil, Trash2, PenTool, Calendar, FileText, Globe } from 'lucide-react';
import { api } from '@/lib/api';
import { useAuthStore } from '@/store/auth-store';
import { useDataCacheStore } from '@/store/data-cache-store';
import { assignmentFormSchema, type AssignmentFormValues } from '@/lib/schemas';
import { Card } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input, Textarea } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { FieldError } from '@/components/ui/field-error';
import { Badge } from '@/components/ui/badge';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import { ConfirmDialog } from '@/components/ui/confirm-dialog';
import { formatDateTime, getNowDateTimeLocalMin, toDateTimeLocalInputValue } from '@/lib/utils';
import { DataLoadingState } from '@/components/ui/data-loading-state';
import { SkeletonCard } from '@/components/ui/skeleton';

export default function AssignmentsPage() {
  const router = useRouter();
  const { user } = useAuthStore();
  const isTeacher = user?.role === 'teacher' || user?.role === 'admin';
  const {
    assignments: assignmentsCache,
    classrooms: classroomsCache,
    setAssignmentsCache,
    setClassroomsCache,
  } = useDataCacheStore();
  const [assignments, setAssignments] = useState<any[]>(() => assignmentsCache?.data ?? []);
  const [classrooms, setClassrooms] = useState<any[]>(() => classroomsCache?.data ?? []);
  const [loading, setLoading] = useState(() => !assignmentsCache);

  const [dialogOpen, setDialogOpen] = useState(false);
  const [editing, setEditing] = useState<any | null>(null);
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

  const load = async () => {
    const hasCache = Boolean(useDataCacheStore.getState().assignments);
    if (!hasCache) setLoading(true);
    try {
      const [aRes, cRes] = await Promise.all([api.get('/assignments'), api.get('/classrooms')]);
      setAssignments(aRes.data);
      setClassrooms(cRes.data);
      setAssignmentsCache(aRes.data);
      setClassroomsCache(cRes.data);
    } catch {
      if (!hasCache) toast.error('Failed to load assignments.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    load();
  }, []);

  const openCreate = async () => {
    setEditing(null);
    let freshClasses = classrooms;
    try {
      const { data } = await api.get('/classrooms');
      freshClasses = data;
      setClassrooms(data);
    } catch {
      // keep existing list
    }
    form.reset({
      classroomId: freshClasses[0]?.id || '',
      title: '',
      subject: 'Critical Thinking',
      language: 'English',
      targetWordCount: 350,
      instructions: '',
      dueDate: '',
    });
    setDialogOpen(true);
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

  const onSaveAssignment = async (values: AssignmentFormValues) => {
    try {
      const payload = {
        ...values,
        dueDate: values.dueDate ? new Date(values.dueDate).toISOString() : undefined,
      };
      if (editing) {
        await api.patch(`/assignments/${editing.id}`, payload);
        toast.success('Assignment updated.');
      } else {
        await api.post('/assignments', payload);
        toast.success('Assignment created!');
      }
      setDialogOpen(false);
      await load();
      window.dispatchEvent(new Event('mesophia:assignments-changed'));
    } catch (err: any) {
      toast.error(err.response?.data?.message || 'Could not save assignment.');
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
      await load();
      window.dispatchEvent(new Event('mesophia:assignments-changed'));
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
          <h1 className="text-2xl font-semibold tracking-tight text-neutral-900">Assignments</h1>
          <p className="text-sm text-neutral-500 mt-0.5">
            Essay prompts, rubrics, word targets, and deadlines.
          </p>
        </div>
        {isTeacher && (
          <Button onClick={openCreate} disabled={classrooms.length === 0}>
            <Plus className="h-4 w-4" />
            New Assignment
          </Button>
        )}
      </div>

      {loading ? (
        <DataLoadingState message="Loading assignments..." rows={4} />
      ) : assignments.length === 0 ? (
        <Card className="p-12 text-center">
          <FileText className="mx-auto h-8 w-8 text-neutral-300 mb-3" />
          <p className="text-sm font-medium text-neutral-900">No assignments yet</p>
          <p className="text-xs text-neutral-500 mt-1">
            {isTeacher && classrooms.length === 0
              ? 'Create a classroom first in My Classes, then add an assignment.'
              : 'Create an assignment prompt to open the writing workspace.'}
          </p>
        </Card>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
          {assignments.map((a) => (
            <Card key={a.id} className="p-5 flex flex-col justify-between gap-4">
              <div>
                <div className="flex items-start justify-between gap-3">
                  <div className="space-y-1">
                    <div className="flex flex-wrap items-center gap-2">
                      <Badge variant="outline">{a.subject}</Badge>
                      <Badge variant="secondary" className="gap-1">
                        <Globe className="h-3 w-3" /> {a.language}
                      </Badge>
                    </div>
                    <h2 className="text-base font-semibold text-neutral-900 pt-1">{a.title}</h2>
                  </div>
                  {isTeacher && (
                    <div className="flex items-center gap-1 shrink-0">
                      <Button variant="ghost" size="icon" onClick={() => openEdit(a)}>
                        <Pencil className="h-4 w-4" />
                      </Button>
                      <Button variant="ghost" size="icon" onClick={() => setDeleteTarget(a)}>
                        <Trash2 className="h-4 w-4 text-neutral-500 hover:text-red-600" />
                      </Button>
                    </div>
                  )}
                </div>

                <p className="mt-2 text-xs leading-relaxed text-neutral-600 line-clamp-3">
                  {a.instructions}
                </p>
              </div>

              <div className="flex flex-wrap items-center justify-between gap-3 border-t border-neutral-100 pt-3">
                <div className="flex items-center gap-3 text-xs text-neutral-500">
                  <span>{a.targetWordCount} words</span>
                  <span className="inline-flex items-center gap-1">
                    <Calendar className="h-3 w-3" />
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
                  {user?.role === 'student' ? 'Write Essay' : 'Open Canvas'}
                </Button>
              </div>
            </Card>
          ))}
        </div>
      )}

      <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
        <DialogContent className="max-w-xl">
          <DialogHeader>
            <DialogTitle>{editing ? 'Edit Assignment' : 'Create Essay Assignment'}</DialogTitle>
            <DialogDescription>
              Configure the prompt, target language, word count, and deadline.
            </DialogDescription>
          </DialogHeader>
          <form onSubmit={form.handleSubmit(onSaveAssignment)} noValidate className="space-y-4">
            <div className="space-y-1">
              <div className="flex items-center justify-between">
                <Label>Classroom</Label>
                <span className="text-[11px] text-[#5C6660]">
                  {classrooms.length} class{classrooms.length === 1 ? '' : 'es'} from database ·{' '}
                  <button
                    type="button"
                    onClick={() => {
                      setDialogOpen(false);
                      router.push('/classrooms');
                    }}
                    className="font-medium text-[#0F3D2E] underline-offset-2 hover:underline"
                  >
                    + Add class
                  </button>
                </span>
              </div>
              <select
                {...form.register('classroomId')}
                className="flex h-10 w-full rounded-xl border border-[#D8D0C0] bg-[#F7F4EE] px-3 text-sm text-[#1C2420] focus:outline-none focus:border-[#0F3D2E] focus:ring-2 focus:ring-[#0F3D2E]/20"
              >
                {classrooms.map((c) => (
                  <option key={c.id} value={c.id} className="bg-[#FBF9F5] text-[#1C2420]">
                    {c.name} ({c.joinCode})
                  </option>
                ))}
              </select>
              <FieldError message={form.formState.errors.classroomId?.message} />
            </div>

            <div className="space-y-1">
              <Label>Assignment Title</Label>
              <Input
                placeholder="Ethics of AI in Schools"
                {...form.register('title')}
                aria-invalid={!!form.formState.errors.title}
              />
              <FieldError message={form.formState.errors.title?.message} />
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              <div className="space-y-1">
                <Label>Subject</Label>
                <Input {...form.register('subject')} />
                <FieldError message={form.formState.errors.subject?.message} />
              </div>
              <div className="space-y-1">
                <Label>Language</Label>
                <select
                  {...form.register('language')}
                  className="flex h-10 w-full rounded-xl border border-[#D8D0C0] bg-[#F7F4EE] px-3 text-sm text-[#1C2420] focus:outline-none focus:border-[#0F3D2E] focus:ring-2 focus:ring-[#0F3D2E]/20"
                >
                  <option value="English" className="bg-[#FBF9F5] text-[#1C2420]">English</option>
                  <option value="German" className="bg-[#FBF9F5] text-[#1C2420]">German</option>
                </select>
              </div>
              <div className="space-y-1">
                <Label>Target Words</Label>
                <Input
                  type="number"
                  {...form.register('targetWordCount')}
                  aria-invalid={!!form.formState.errors.targetWordCount}
                />
                <FieldError message={form.formState.errors.targetWordCount?.message} />
              </div>
            </div>

            <div className="space-y-1">
              <Label>Instructions / Prompt</Label>
              <Textarea
                placeholder="Write a structured argument including at least one counter-argument..."
                {...form.register('instructions')}
                aria-invalid={!!form.formState.errors.instructions}
              />
              <FieldError message={form.formState.errors.instructions?.message} />
            </div>

            <div className="space-y-1">
              <Label>Due Date &amp; Time</Label>
              <Input
                type="datetime-local"
                min={getNowDateTimeLocalMin()}
                {...form.register('dueDate')}
                aria-invalid={!!form.formState.errors.dueDate}
              />
              <FieldError message={form.formState.errors.dueDate?.message} />
            </div>

            <div className="flex justify-end gap-2 pt-2">
              <Button type="button" variant="outline" onClick={() => setDialogOpen(false)}>
                Cancel
              </Button>
              <Button type="submit" disabled={form.formState.isSubmitting}>
                {form.formState.isSubmitting
                  ? 'Saving...'
                  : editing
                    ? 'Save Changes'
                    : 'Create Assignment'}
              </Button>
            </div>
          </form>
        </DialogContent>
      </Dialog>

      <ConfirmDialog
        open={!!deleteTarget}
        onOpenChange={(o) => !o && setDeleteTarget(null)}
        title={`Delete "${deleteTarget?.title}"?`}
        description="Are you sure you want to delete this assignment? It will be soft-deleted and hidden."
        confirmLabel="Delete"
        loading={deleting}
        onConfirm={handleDelete}
      />
    </div>
  );
}
