'use client';

import { useActionState, useEffect } from 'react';
import Link from 'next/link';
import { forgotPasswordAction } from '@/features/auth/actions';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Mail, AlertCircle, ArrowRight } from '@/components/icons';
import { useToast } from '@/components/ui/toast-provider';

export function ForgotPasswordClient() {
  const [state, formAction, isPending] = useActionState(forgotPasswordAction, undefined);
  const toast = useToast();

  useEffect(() => {
    if (state?.success && state?.message) {
      toast.success(state.message, 'Reset Link Sent');
    }
  }, [state, toast]);

  return (
    <div className="min-h-screen w-full flex items-center justify-center bg-slate-50 font-sans relative overflow-hidden py-12 px-4 sm:px-6 lg:px-8">
      {/* Technical neutral grid background (no blue glows) */}
      <div className="absolute inset-0 bg-[linear-gradient(to_right,#e2e8f0_1px,transparent_1px),linear-gradient(to_bottom,#e2e8f0_1px,transparent_1px)] bg-[size:3rem_3rem] [mask-image:radial-gradient(ellipse_60%_50%_at_50%_50%,#000_70%,transparent_100%)] opacity-30 pointer-events-none" />
      <div className="noise-overlay" />

      {/* Main Container */}
      <div className="w-full max-w-[460px] z-10 animate-in fade-in slide-in-from-bottom-4 duration-500">
        {/* Top Brand Title */}
        <div className="flex flex-col items-center mb-8">
          <h1 className="text-2xl font-extrabold uppercase tracking-widest font-heading text-slate-900">
            Label B2B
          </h1>
        </div>

        {/* Card Body */}
        <div className="bg-white border border-slate-200/80 rounded-3xl p-8 sm:p-10 shadow-[0_20px_50px_rgba(15,23,42,0.06)] relative overflow-hidden">
          <div className="absolute top-0 inset-x-0 h-1 bg-gradient-to-r from-slate-800 via-slate-500 to-slate-800" />
          
          <header className="mb-8 text-center">
            <h2 className="text-xl font-bold text-slate-850 font-heading">
              Reset Password
            </h2>
            <p className="text-xs text-slate-655 mt-2 leading-relaxed font-medium">
              Provide your account email address, and we'll send you a link to reset your password.
            </p>
          </header>

          <form action={formAction} className="space-y-6">
            {/* Global Errors / Messages */}
            {state?.errors?.global && (
              <div className="flex items-center gap-3 p-3.5 bg-rose-50 border border-rose-100 text-rose-800 rounded-2xl text-xs animate-shake">
                <AlertCircle className="w-4 h-4 shrink-0 text-rose-500" />
                <p className="font-medium">{state.errors.global[0]}</p>
              </div>
            )}

            {/* Email Input Field */}
            <div className="space-y-2">
              <Label htmlFor="email" className="text-slate-900 font-bold text-xs uppercase tracking-wider block">
                Business Email Address
              </Label>
              <div className="relative">
                <Input
                  id="email"
                  name="email"
                  type="email"
                  placeholder="name@company.com"
                  autoComplete="email"
                  className="pl-10 bg-slate-50/50 border-slate-200 focus-visible:ring-slate-900/10 focus-visible:border-slate-800 text-slate-800 placeholder-slate-400/70 h-11 rounded-xl transition-all"
                  required
                />
                <Mail className="absolute left-3.5 top-3.5 w-4 h-4 text-slate-400" />
              </div>
              {state?.errors?.email && (
                <p className="text-xs text-rose-500 mt-1">{state.errors.email[0]}</p>
              )}
            </div>

            {/* Submit Action Button */}
            <Button
              type="submit"
              disabled={isPending}
              className="w-full h-11 bg-slate-900 hover:bg-slate-800 text-white font-semibold rounded-xl shadow-sm hover:shadow transition-all duration-200 active:scale-98 disabled:opacity-50 disabled:scale-100 flex items-center justify-center gap-2 cursor-pointer"
            >
              <span>{isPending ? 'Sending Link…' : 'Send Reset Link'}</span>
              <ArrowRight className="w-4 h-4 text-white" />
            </Button>
          </form>

          {/* Footer Back Link */}
          <div className="text-center mt-6 pt-6 border-t border-slate-100 text-xs text-slate-500">
            Remembered your password?{' '}
            <Link
              href="/login"
              className="font-bold text-indigo-650 hover:text-indigo-855 transition-colors underline underline-offset-4"
            >
              Sign In
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}
