'use client';

import React, { useEffect, useState } from 'react';
import { Loader2, ShieldAlert } from 'lucide-react';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Textarea } from '@/components/ui/input';
import { Label } from '@/components/ui/label';

export function RestrictUserModal({
  target,
  onClose,
  onConfirm,
  loading,
}: {
  target: { id: string; label: string; isRestricted: boolean } | null;
  onClose: () => void;
  onConfirm: (reason: string) => void | Promise<void>;
  loading: boolean;
}) {
  const [reason, setReason] = useState('');

  useEffect(() => {
    if (target) setReason('');
  }, [target]);

  return (
    <Dialog open={!!target} onOpenChange={(o) => !o && onClose()}>
      <DialogContent className="max-w-md">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2 text-[#1C2420]">
            <ShieldAlert className="h-5 w-5 text-red-700" />
            Restrict {target?.label}?
          </DialogTitle>
          <DialogDescription>
            This user will immediately be blocked from signing in, creating classrooms, or submitting essays until unrestricted.
          </DialogDescription>
        </DialogHeader>

        <div className="space-y-1.5">
          <Label htmlFor="restriction-reason">Restriction Reason (optional)</Label>
          <Textarea
            id="restriction-reason"
            placeholder="e.g., Policy violation or pending verification..."
            value={reason}
            onChange={(e) => setReason(e.target.value)}
            className="min-h-[80px]"
          />
        </div>

        <div className="flex justify-end gap-2 pt-2">
          <Button type="button" variant="outline" onClick={onClose} disabled={loading}>
            Cancel
          </Button>
          <Button
            type="button"
            variant="destructive"
            onClick={() => onConfirm(reason)}
            disabled={loading}
          >
            {loading ? (
              <>
                <Loader2 className="h-4 w-4 animate-spin" />
                Restricting...
              </>
            ) : (
              'Confirm Restriction'
            )}
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  );
}
