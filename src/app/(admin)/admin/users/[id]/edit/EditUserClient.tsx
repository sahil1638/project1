'use client';

import { useTransition } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { Users, Loader2, ArrowLeft } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { useToast } from '@/components/ui/toast-provider';
import { updateUserAction } from '@/features/users/actions';
import { userUpdateSchema } from '@/features/users/types';
import * as z from 'zod';

type FormData = z.infer<typeof userUpdateSchema>;

interface EditUserClientProps {
  targetUser: {
    id: string;
    name: string;
    email: string;
    mobile_number: string;
    user_type: 'admin' | 'salesperson' | 'customer';
  };
}

export function EditUserClient({ targetUser }: EditUserClientProps) {
  const router = useRouter();
  const { success, error } = useToast();
  const [isPending, startTransition] = useTransition();

  const {
    register,
    handleSubmit,
    setValue,
    watch,
    formState: { errors },
  } = useForm<FormData>({
    resolver: zodResolver(userUpdateSchema),
    defaultValues: {
      name: targetUser.name,
      email: targetUser.email,
      mobile_number: targetUser.mobile_number,
      user_type: targetUser.user_type as 'admin' | 'salesperson',
      password: '',
    },
  });

  const selectedRole = watch('user_type');

  const onSubmit = (data: FormData) => {
    startTransition(async () => {
      const res = await updateUserAction(targetUser.id, data);
      if (res.success) {
        success(`Internal account for ${data.name} has been updated.`, 'User Updated');
        router.push('/admin/users');
        router.refresh();
      } else {
        error(res.error || 'Failed to update user account.', 'Error');
      }
    });
  };

  return (
    <div className="space-y-6">
      {/* Back link */}
      <Link
        href="/admin/users"
        className="inline-flex items-center gap-1.5 text-xs font-semibold text-slate-400 hover:text-white transition-colors"
      >
        <ArrowLeft className="w-3.5 h-3.5" />
        <span>Back to users list</span>
      </Link>

      {/* Header */}
      <div className="space-y-1">
        <h1 className="text-2xl font-bold tracking-tight text-white flex items-center gap-2.5">
          <Users className="w-6 h-6 text-indigo-400" />
          <span>Edit Internal User</span>
        </h1>
        <p className="text-sm text-slate-400">
          Modify credentials, mobile number, or system role settings.
        </p>
      </div>

      {/* Form Container */}
      <form
        onSubmit={handleSubmit(onSubmit)}
        className="bg-slate-900/40 border border-slate-800 p-6 rounded-2xl backdrop-blur-md space-y-6"
      >
        {/* Full Name */}
        <div className="space-y-2">
          <Label htmlFor="name" className="text-xs font-semibold text-slate-300">
            Full Name
          </Label>
          <Input
            id="name"
            placeholder="John Doe"
            {...register('name')}
            className="bg-slate-950 border-slate-800 text-slate-100 placeholder:text-slate-600 focus-visible:ring-indigo-600/50 rounded-xl"
          />
          {errors.name && (
            <p className="text-xs text-rose-400 font-semibold">{errors.name.message}</p>
          )}
        </div>

        {/* Email Address */}
        <div className="space-y-2">
          <Label htmlFor="email" className="text-xs font-semibold text-slate-300">
            Email Address
          </Label>
          <Input
            id="email"
            type="email"
            placeholder="johndoe@labelb2b.com"
            {...register('email')}
            className="bg-slate-950 border-slate-800 text-slate-100 placeholder:text-slate-600 focus-visible:ring-indigo-600/50 rounded-xl"
          />
          {errors.email && (
            <p className="text-xs text-rose-400 font-semibold">{errors.email.message}</p>
          )}
        </div>

        {/* Mobile Number */}
        <div className="space-y-2">
          <Label htmlFor="mobile_number" className="text-xs font-semibold text-slate-300">
            Mobile Number
          </Label>
          <Input
            id="mobile_number"
            placeholder="9876543210"
            {...register('mobile_number')}
            className="bg-slate-950 border-slate-800 text-slate-100 placeholder:text-slate-600 focus-visible:ring-indigo-600/50 rounded-xl"
          />
          {errors.mobile_number && (
            <p className="text-xs text-rose-400 font-semibold">{errors.mobile_number.message}</p>
          )}
        </div>

        {/* User Role */}
        <div className="space-y-2">
          <Label className="text-xs font-semibold text-slate-300">System Role</Label>
          <Select
            value={selectedRole}
            onValueChange={(val) => setValue('user_type', val as 'admin' | 'salesperson')}
          >
            <SelectTrigger className="bg-slate-950 border-slate-800 text-slate-100 focus:ring-indigo-600/50 rounded-xl">
              <SelectValue placeholder="Select system role" />
            </SelectTrigger>
            <SelectContent className="bg-slate-900 border-slate-800 text-slate-100">
              <SelectItem value="salesperson">Salesperson</SelectItem>
              <SelectItem value="admin">Administrator</SelectItem>
            </SelectContent>
          </Select>
          {errors.user_type && (
            <p className="text-xs text-rose-400 font-semibold">{errors.user_type.message}</p>
          )}
        </div>

        {/* Password (Optional for edit) */}
        <div className="space-y-2">
          <Label htmlFor="password" className="text-xs font-semibold text-slate-300">
            New Password <span className="text-slate-500 font-normal">(Optional)</span>
          </Label>
          <Input
            id="password"
            type="password"
            placeholder="••••••••"
            {...register('password')}
            className="bg-slate-950 border-slate-800 text-slate-100 placeholder:text-slate-600 focus-visible:ring-indigo-600/50 rounded-xl"
          />
          {errors.password && (
            <p className="text-xs text-rose-400 font-semibold">{errors.password.message}</p>
          )}
          <span className="text-[10px] text-slate-500 block leading-normal">
            Leave blank if you do not want to change the user's password. If changed, must be at least 6 characters.
          </span>
        </div>

        {/* Submit */}
        <Button
          type="submit"
          disabled={isPending}
          className="w-full bg-indigo-600 hover:bg-indigo-500 text-white font-semibold rounded-xl py-2.5 flex items-center justify-center gap-2 shadow-lg shadow-indigo-600/10 transition-all"
        >
          {isPending ? (
            <>
              <Loader2 className="w-4 h-4 animate-spin" />
              <span>Updating User Account...</span>
            </>
          ) : (
            <span>Update Account Details</span>
          )}
        </Button>
      </form>
    </div>
  );
}
