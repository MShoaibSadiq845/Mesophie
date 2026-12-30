'use client';

import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { toast } from 'sonner';
import {
  Plus,
  Pencil,
  Trash2,
  Users,
  UserPlus,
  Copy,
  Check,
  ShieldCheck,
  ArrowRight,
} from 'lucide-react';
import { api } from '@/lib/api';
import { useAuthStore } from '@/store/auth-store';
import { useDataCacheStore } from '@/store/data-cache-store';
import {
  classroomFormSchema,
  addStudentsFormSchema,
  type ClassroomFormValues,
  type AddStudentsFormValues,
} from '@/lib/schemas';
import { Card } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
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
import { DataLoadingState } from '@/components/ui/data-loading-state';

export default function ClassroomsPage() {
  const { user } = useAuthStore();
  const isTeacher = user?.role === 'teacher' || user?.role === 'admin';
  const { classrooms: classroomsCache, setClassroomsCache } = useDataCacheStore();
  const [classrooms, setClassrooms] = useState<any[]>(() => classroomsCache?.data ?? []);
  const [loading, setLoading] = useState(() => !classroomsCache);
  const [copiedCode, setCopiedCode] = useState<string | null>(null);

  const [dialogOpen, setDialogOpen] = useState(false);
  const [editing, setEditing] = useState<any | null>(null);
  const [stuDialogClass, setStuDialogClass] = useState<any | null>(null);
  const [deleting, setDeleting] = useState(false);
  const [deleteTarget, setDeleteTarget] = useState<{
    type: 'classroom' | 'student';
    id: string;
    classroomId?: string;
    label: string;
  } | null>(null);

  const classForm = useForm<ClassroomFormValues>({
    resolver: zodResolver(classroomFormSchema),
    mode: 'onTouched',
    defaultValues: { name: '', gradeLevel: '', joinCode: '' },
  });

  const stuForm = useForm<AddStudentsFormValues>({
    resolver: zodResolver(addStudentsFormSchema),
    mode: 'onTouched',
    defaultValues: { customPseudonym: '', bulkCount: 5 },
  });

  const load = async () => {
    const hasCache = Boolean(useDataCacheStore.getState().classrooms);
    if (!hasCache) setLoading(true);
    try {
      const { data } = await api.get('/classrooms');
      setClassrooms(data);
      setClassroomsCache(data);
    } catch {
      if (!hasCache) toast.error('Failed to load classrooms.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    load();
  }, []);

  const openCreate = () => {
    setEditing(null);
    classForm.reset({ name: '', gradeLevel: '', joinCode: '' });
    setDialogOpen(true);
  };

  const openEdit = (cls: any) => {
    setEditing(cls);
    classForm.reset({ name: cls.name, gradeLevel: cls.gradeLevel, joinCode: cls.joinCode });
    setDialogOpen(true);
  };

  const onSaveClassroom = async (values: ClassroomFormValues) => {
    try {
      if (editing) {
        await api.patch(`/classrooms/${editing.id}`, values);
        toast.success('Classroom updated.');
      } else {
        await api.post('/classrooms', {
          name: values.name,
          gradeLevel: values.gradeLevel,
          joinCode: values.joinCode || undefined,
        });
        toast.success('Classroom created!');
      }
      window.dispatchEvent(new Event('mesophia:classes-changed'));
      setDialogOpen(false);
      load();
    } catch (err: any) {
      toast.error(err.response?.data?.message || 'Could not save classroom.');
    }
  };

  const onAddStudents = async (values: AddStudentsFormValues) => {
    if (!stuDialogClass) return;
    try {
      if (values.customPseudonym?.trim()) {
        await api.post(`/classrooms/${stuDialogClass.id}/students`, {
          pseudonymId: values.customPseudonym.trim(),
        });
        toast.success(`Added pseudonym ${values.customPseudonym.trim()}.`);
      } else {
        await api.post(`/classrooms/${stuDialogClass.id}/students`, {
          count: values.bulkCount,
        });
        toast.success(`Generated ${values.bulkCount} pseudonym IDs.`);
      }
      stuForm.reset({ customPseudonym: '', bulkCount: 5 });
      setStuDialogClass(null);
      window.dispatchEvent(new Event('mesophia:classes-changed'));
      load();
    } catch (err: any) {
      toast.error(err.response?.data?.message || 'Could not generate pseudonym IDs.');
    }
  };

  const handleDeleteConfirm = async () => {
    if (!deleteTarget) return;
    setDeleting(true);
    try {
      if (deleteTarget.type === 'classroom') {
        await api.delete(`/classrooms/${deleteTarget.id}`);
        toast.success('Classroom deleted.');
      } else {
        await api.delete(`/classrooms/${deleteTarget.classroomId}/students/${deleteTarget.id}`);
        toast.success(`Removed ${deleteTarget.label}.`);
      }
      setDeleteTarget(null);
      window.dispatchEvent(new Event('mesophia:classes-changed'));
      load();
    } catch (err: any) {
      toast.error(err.response?.data?.message || 'Delete failed.');
    } finally {
      setDeleting(false);
    }
  };

  const copyCode = (code: string) => {
    navigator.clipboard.writeText(code);
    setCopiedCode(code);
    toast.success(`Copied class code ${code}`);
    setTimeout(() => setCopiedCode(null), 1500);
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight text-neutral-900">My Classes</h1>
          <p className="text-sm text-neutral-500 mt-0.5">
            Manage classrooms and GDPR-friendly pseudonymized student IDs.
          </p>
        </div>
        {isTeacher && (
          <Button onClick={openCreate}>
            <Plus className="h-4 w-4" />
            New Classroom
          </Button>
        )}
      </div>

      {loading ? (
        <DataLoadingState message="Loading classes..." rows={5} />
      ) : classrooms.length === 0 ? (
        <Card className="p-12 text-center">
          <Users className="mx-auto h-8 w-8 text-neutral-300 mb-3" />
          <p className="text-sm font-medium text-neutral-900">No classrooms yet</p>
          <p className="text-xs text-neutral-500 mt-1 mb-4">
            Create a class to generate a join code and pseudonym IDs for your students.
          </p>
          {isTeacher && (
            <Button onClick={openCreate} size="sm">
              <Plus className="h-4 w-4" /> Create First Class
            </Button>
          )}
        </Card>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
          {classrooms.map((cls) => (
            <Card key={cls.id} className="p-5 flex flex-col gap-4">
              <div className="flex items-start justify-between gap-3">
                <div>
                  <div className="flex items-center gap-2">
                    <h2 className="text-base font-semibold text-neutral-900">{cls.name}</h2>
                    <Badge variant="outline">{cls.gradeLevel}</Badge>
                  </div>
                  <div className="mt-2 flex items-center gap-2">
                    <button
                      onClick={() => copyCode(cls.joinCode)}
                      className="inline-flex items-center gap-1.5 rounded-lg bg-neutral-100 px-2.5 py-1 text-xs font-mono font-medium text-neutral-900 hover:bg-neutral-200 transition-colors"
                    >
                      Code: {cls.joinCode}
                      {copiedCode === cls.joinCode ? (
                        <Check className="h-3 w-3" />
                      ) : (
                        <Copy className="h-3 w-3 text-neutral-500" />
                      )}
                    </button>
                    <span className="text-xs text-neutral-500">
                      {cls.studentCount || 0} student{(cls.studentCount || 0) === 1 ? '' : 's'}
                    </span>
                  </div>
                </div>

                {isTeacher && (
                  <div className="flex items-center gap-1">
                    <Button variant="ghost" size="icon" onClick={() => openEdit(cls)} title="Edit classroom">
                      <Pencil className="h-4 w-4" />
                    </Button>
                    <Button
                      variant="ghost"
                      size="icon"
                      onClick={() => setDeleteTarget({ type: 'classroom', id: cls.id, label: cls.name })}
                      title="Delete classroom"
                    >
                      <Trash2 className="h-4 w-4 text-neutral-500 hover:text-red-600" />
                    </Button>
                  </div>
                )}
              </div>

              <div className="border-t border-neutral-100 pt-3">
                <div className="flex items-center justify-between mb-2.5">
                  <span className="inline-flex items-center gap-1.5 text-xs font-medium text-neutral-600">
                    <ShieldCheck className="h-3.5 w-3.5" />
                    Pseudonym IDs (No emails stored)
                  </span>
                  {isTeacher && (
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => {
                        stuForm.reset({ customPseudonym: '', bulkCount: 5 });
                        setStuDialogClass(cls);
                      }}
                    >
                      <UserPlus className="h-3.5 w-3.5" />
                      Generate IDs
                    </Button>
                  )}
                </div>

                {(cls.students || []).length === 0 ? (
                  <p className="text-xs text-neutral-400 italic py-2">
                    No pseudonym student IDs generated yet.
                  </p>
                ) : (
                  <div className="flex flex-wrap gap-2">
                    {cls.students.slice(0, 8).map((s: any) => (
                      <div
                        key={s.id}
                        className="inline-flex items-center gap-1.5 rounded-full border border-[#DDD5C5] bg-[#F5F1E8] px-2.5 py-1 text-xs font-medium text-[#1C2420]"
                      >
                        <span>{s.pseudonymId}</span>
                        {isTeacher && (
                          <button
                            onClick={() =>
                              setDeleteTarget({
                                type: 'student',
                                id: s.id,
                                classroomId: cls.id,
                                label: s.pseudonymId,
                              })
                            }
                            className="text-[#5C6660] hover:text-red-600"
                            title="Remove student"
                          >
                            <Trash2 className="h-3 w-3" />
                          </button>
                        )}
                      </div>
                    ))}
                  </div>
                )}

                <div className="mt-4 pt-3 border-t border-[#DDD5C5]/60 flex justify-end">
                  <Link
                    href={`/classrooms/${cls.id}`}
                    className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#0F3D2E] hover:text-[#C89D3C] transition-colors"
                  >
                    Manage Class &amp; Students
                    <ArrowRight className="h-3.5 w-3.5" />
                  </Link>
                </div>
              </div>
            </Card>
          ))}
        </div>
      )}

      {/* Create / Edit Classroom Modal */}
      <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>{editing ? 'Edit Classroom' : 'Create New Classroom'}</DialogTitle>
            <DialogDescription>
              Students join using the class code and their generated pseudonym ID.
            </DialogDescription>
          </DialogHeader>
          <form onSubmit={classForm.handleSubmit(onSaveClassroom)} noValidate className="space-y-4">
            <div className="space-y-1">
              <Label>Class Name</Label>
              <Input
                placeholder="Biology & Ethics"
                {...classForm.register('name')}
                aria-invalid={!!classForm.formState.errors.name}
              />
              <FieldError message={classForm.formState.errors.name?.message} />
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div className="space-y-1">
                <Label>Grade Level</Label>
                <Input
                  placeholder="Grade 10A"
                  {...classForm.register('gradeLevel')}
                  aria-invalid={!!classForm.formState.errors.gradeLevel}
                />
                <FieldError message={classForm.formState.errors.gradeLevel?.message} />
              </div>
              <div className="space-y-1">
                <Label>Join Code (optional)</Label>
                <Input
                  placeholder="BIO-10A"
                  {...classForm.register('joinCode', {
                    onChange: (e) => {
                      e.target.value = e.target.value.toUpperCase();
                    },
                  })}
                  aria-invalid={!!classForm.formState.errors.joinCode}
                />
                <FieldError message={classForm.formState.errors.joinCode?.message} />
              </div>
            </div>
            <div className="flex justify-end gap-2 pt-2">
              <Button type="button" variant="outline" onClick={() => setDialogOpen(false)}>
                Cancel
              </Button>
              <Button type="submit" disabled={classForm.formState.isSubmitting}>
                {classForm.formState.isSubmitting
                  ? 'Saving...'
                  : editing
                    ? 'Save Changes'
                    : 'Create Class'}
              </Button>
            </div>
          </form>
        </DialogContent>
      </Dialog>

      {/* Generate Pseudonym IDs Modal */}
      <Dialog open={!!stuDialogClass} onOpenChange={(o) => !o && setStuDialogClass(null)}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Generate Pseudonym Student IDs</DialogTitle>
            <DialogDescription>
              Add anonymous student codes to <strong>{stuDialogClass?.name}</strong> (no emails or real names).
            </DialogDescription>
          </DialogHeader>
          <form onSubmit={stuForm.handleSubmit(onAddStudents)} noValidate className="space-y-4">
            <div className="space-y-1">
              <Label>Custom Pseudonym ID (single student, optional)</Label>
              <Input
                placeholder="e.g., Student_08"
                {...stuForm.register('customPseudonym')}
                aria-invalid={!!stuForm.formState.errors.customPseudonym}
              />
              <FieldError message={stuForm.formState.errors.customPseudonym?.message} />
            </div>
            <div className="space-y-1">
              <Label>Or Bulk Generate Count (1–30)</Label>
              <Input
                type="number"
                {...stuForm.register('bulkCount')}
                aria-invalid={!!stuForm.formState.errors.bulkCount}
              />
              <FieldError message={stuForm.formState.errors.bulkCount?.message} />
            </div>
            <div className="flex justify-end gap-2 pt-2">
              <Button type="button" variant="outline" onClick={() => setStuDialogClass(null)}>
                Cancel
              </Button>
              <Button
                type="submit"
                loading={stuForm.formState.isSubmitting}
                loadingText="Generating..."
              >
                Generate IDs
              </Button>
            </div>
          </form>
        </DialogContent>
      </Dialog>

      <ConfirmDialog
        open={!!deleteTarget}
        onOpenChange={(o) => !o && setDeleteTarget(null)}
        title={`Delete ${deleteTarget?.label}?`}
        description="This item will be soft-deleted and hidden from the dashboard. Use GDPR Settings for permanent Right to Erasure."
        confirmLabel="Delete"
        loading={deleting}
        onConfirm={handleDeleteConfirm}
      />
    </div>
  );
}
