'use client';

import { useEffect, useTransition } from 'react';
import { useForm, useWatch } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import * as z from 'zod';
import { Loader2 } from '@/components/icons';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { useToast } from '@/components/ui/toast-provider';
import { createUserAction, updateUserAction } from '@/features/users/actions';
import {
  getInternalRoleLabel,
  internalRoleOptions,
  type InternalRole,
  userCreateSchema,
  userUpdateSchema,
} from '@/features/users/types';

// ─── Types ───────────────────────────────────────────────────────────────────

export interface UserRecord {
  id: string;
  name: string;
  email: string;
  mobile_number: string;
  user_type: 'admin' | 'salesperson' | 'customer';
  status: 'request' | 'approved' | 'disabled';
  created_at: string;
}

type CreateFormData = z.infer<typeof userCreateSchema>;
type EditFormData = z.infer<typeof userUpdateSchema>;

interface UserFormCreateProps {
  mode: 'create';
  targetUser?: never;
  onSuccess: () => void;
}

interface UserFormEditProps {
  mode: 'edit';
  targetUser: UserRecord;
  onSuccess: () => void;
}

export type UserFormProps = UserFormCreateProps | UserFormEditProps;

// ─── Component ───────────────────────────────────────────────────────────────

export function UserForm({ mode, targetUser, onSuccess }: UserFormProps) {
  const { success, error } = useToast();
  const [isPending, startTransition] = useTransition();

  const isEdit = mode === 'edit';

  // Use the appropriate schema depending on mode
  const schema = isEdit ? userUpdateSchema : userCreateSchema;

  const {
    register,
    handleSubmit,
    setValue,
    control,
    reset,
    formState: { errors },
  } = useForm<CreateFormData | EditFormData>({
    resolver: zodResolver(schema),
    defaultValues: isEdit
      ? {
        name: targetUser.name,
        email: targetUser.email,
        mobile_number: targetUser.mobile_number,
        user_type: targetUser.user_type as 'admin' | 'salesperson',
        password: '',
      }
      : {
        name: '',
        email: '',
        mobile_number: '',
        user_type: 'salesperson',
        password: '',
      },
  });

  // Re-populate form when the targetUser changes (e.g. opening edit for a different user)
  useEffect(() => {
    if (isEdit && targetUser) {
      reset({
        name: targetUser.name,
        email: targetUser.email,
        mobile_number: targetUser.mobile_number,
        user_type: targetUser.user_type as 'admin' | 'salesperson',
        password: '',
      });
    }
  }, [isEdit, targetUser, reset]);

  const selectedRole = useWatch({ control, name: 'user_type' }) as InternalRole;

  const onSubmit = (data: CreateFormData | EditFormData) => {
    startTransition(async () => {
      if (isEdit) {
        const res = await updateUserAction(targetUser.id, data);
        if (res.success) {
          success(`Internal account for ${data.name} has been updated.`, 'User Updated');
          onSuccess();
        } else {
          error(res.error || 'Failed to update user account.', 'Error');
        }
      } else {
        const res = await createUserAction(data);
        if (res.success) {
          success(
            `Internal account for ${data.name} was successfully created.`,
            'User Created'
          );
          reset();
          onSuccess();
        } else {
          error(res.error || 'Failed to create user account.', 'Error');
        }
      }
    });
  };

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="space-y-4 pt-4">
      {/* Full Name */}
      <div className="space-y-1.5">
        <Label
          htmlFor="user-name"
          className="text-xs font-semibold text-slate-655 uppercase tracking-wider"
        >
          Full Name
        </Label>
        <Input
          id="user-name"
          placeholder="John Doe"
          {...register('name')}
          className="bg-slate-50/50 border-slate-200 text-slate-800 placeholder:text-slate-400 rounded-xl h-11 focus-visible:ring-indigo-650/30"
        />
        {errors.name && (
          <p className="text-xs text-rose-600 font-semibold">{errors.name.message}</p>
        )}
      </div>

      {/* Email Address */}
      <div className="space-y-1.5">
        <Label
          htmlFor="user-email"
          className="text-xs font-semibold text-slate-655 uppercase tracking-wider"
        >
          Email Address
        </Label>
        <Input
          id="user-email"
          type="email"
          placeholder="johndoe@labelb2b.com"
          {...register('email')}
          className="bg-slate-50/50 border-slate-200 text-slate-800 placeholder:text-slate-400 rounded-xl h-11 focus-visible:ring-indigo-650/30"
        />
        {errors.email && (
          <p className="text-xs text-rose-600 font-semibold">{errors.email.message}</p>
        )}
      </div>

      <div className="grid grid-cols-[minmax(0,1fr)_minmax(0,1fr)] gap-4">
        {/* Mobile Number */}
        <div className="min-w-0 space-y-1.5">
          <Label
            htmlFor="user-mobile"
            className="text-xs font-semibold text-slate-655 uppercase tracking-wider"
          >
            Mobile Number
          </Label>
          <Input
            id="user-mobile"
            placeholder="9876543210"
            {...register('mobile_number')}
            className="bg-slate-50/50 border-slate-200 text-slate-800 placeholder:text-slate-400 rounded-xl h-11 focus-visible:ring-indigo-650/30"
          />
          {errors.mobile_number && (
            <p className="text-xs text-rose-600 font-semibold">{errors.mobile_number.message}</p>
          )}
        </div>

        {/* System Role */}
        <div className="min-w-0 space-y-1.5">
          <Label className="text-xs font-semibold text-slate-655 uppercase tracking-wider">
            System Role
          </Label>
          <Select
            value={selectedRole}
            onValueChange={(val) => setValue('user_type', val as InternalRole)}
          >
            <SelectTrigger className="min-w-0 bg-slate-50/50 border-slate-200 text-slate-800 rounded-xl h-11 px-4 text-base focus:ring-indigo-650/30 md:text-sm">
              <SelectValue placeholder="Select system role">
                {getInternalRoleLabel(selectedRole)}
              </SelectValue>
            </SelectTrigger>
            <SelectContent className="bg-white border-slate-200 text-slate-800">
              {internalRoleOptions.map((role) => (
                <SelectItem key={role.value} value={role.value}>
                  {role.label}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
          {errors.user_type && (
            <p className="text-xs text-rose-600 font-semibold">{errors.user_type.message}</p>
          )}
        </div>
      </div>

      {/* Password */}
      <div className="space-y-1.5">
        <Label
          htmlFor="user-password"
          className="text-xs font-semibold text-slate-655 uppercase tracking-wider"
        >
          {isEdit ? (
            <>
              New Password{' '}
              <span className="text-slate-400 font-normal lowercase">(Optional)</span>
            </>
          ) : (
            'Sign In Password'
          )}
        </Label>
        <Input
          id="user-password"
          type="password"
          placeholder="••••••••"
          {...register('password')}
          className="bg-slate-50/50 border-slate-200 text-slate-800 placeholder:text-slate-400 rounded-xl h-11 focus-visible:ring-indigo-650/30"
        />
        {errors.password && (
          <p className="text-xs text-rose-600 font-semibold">{errors.password.message}</p>
        )}
        <span className="text-[10px] text-slate-500 block leading-normal mt-1">
          {isEdit
            ? "Leave blank if you do not want to change the user's password. If changed, must be at least 8 characters."
            : 'Must be at least 8 characters. Provide this password to the user for their initial sign in.'}
        </span>
      </div>

      {/* Submit */}
      <Button
        type="submit"
        disabled={isPending}
        className="w-full bg-indigo-650 hover:bg-indigo-755 text-white font-semibold rounded-xl py-3 flex items-center justify-center gap-2 shadow-[0_4px_12px_rgba(79,70,229,0.1)] transition-all cursor-pointer"
      >
        {isPending ? (
          <>
            <Loader2 className="w-4 h-4 animate-spin" />
            <span>{isEdit ? 'Updating User Account...' : 'Creating User Account...'}</span>
          </>
        ) : isEdit ? (
          <span>Update Account Details</span>
        ) : (
          <span>Create Internal Account</span>
        )}
      </Button>
    </form>
  );
}
