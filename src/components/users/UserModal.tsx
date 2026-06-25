'use client';

import { Edit, UserPlus } from '@/components/icons';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import { UserForm, type UserRecord } from './UserForm';

// ─── Types ───────────────────────────────────────────────────────────────────

interface UserModalCreateProps {
  mode: 'create';
  isOpen: boolean;
  onOpenChange: (open: boolean) => void;
  onSuccess: () => void;
  targetUser?: never;
}

interface UserModalEditProps {
  mode: 'edit';
  isOpen: boolean;
  onOpenChange: (open: boolean) => void;
  onSuccess: () => void;
  targetUser: UserRecord;
}

type UserModalProps = UserModalCreateProps | UserModalEditProps;

// ─── Component ───────────────────────────────────────────────────────────────

export function UserModal({ mode, isOpen, onOpenChange, onSuccess, targetUser }: UserModalProps) {
  const isEdit = mode === 'edit';

  return (
    <Dialog open={isOpen} onOpenChange={onOpenChange}>
      <DialogContent className="bg-white border border-slate-200 text-slate-900 max-w-xl rounded-2xl p-6 shadow-2xl overflow-y-auto max-h-[90vh]">
        <DialogHeader>
          <DialogTitle className="text-lg font-bold text-slate-850 flex items-center gap-2.5 font-heading">
            {isEdit ? (
              <>
                <Edit className="w-5 h-5 text-indigo-655" />
                <span>Edit Internal User</span>
              </>
            ) : (
              <>
                <UserPlus className="w-5 h-5 text-indigo-650" />
                <span>Add Internal User</span>
              </>
            )}
          </DialogTitle>
        </DialogHeader>

        {isEdit ? (
          <UserForm
            mode="edit"
            targetUser={targetUser}
            onSuccess={onSuccess}
          />
        ) : (
          <UserForm
            mode="create"
            onSuccess={onSuccess}
          />
        )}
      </DialogContent>
    </Dialog>
  );
}
