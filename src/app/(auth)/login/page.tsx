'use client';

import { useActionState, useEffect } from 'react';
import Link from 'next/link';
import { useSearchParams } from 'next/navigation';
import { loginAction } from '@/features/auth/actions';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { KeyRound, Mail, AlertCircle, ShieldCheck } from 'lucide-react';

export default function LoginPage() {
  const [state, formAction, isPending] = useActionState(loginAction, undefined);
  const searchParams = useSearchParams();
  const errorParam = searchParams.get('error');

  return (
    <div className="relative min-h-screen flex items-center justify-center bg-slate-950 overflow-hidden font-sans">
      {/* Premium Background Gradients */}
      <div className="absolute top-[-20%] left-[-20%] w-[60%] h-[60%] rounded-full bg-indigo-500/10 blur-[120px] pointer-events-none animate-pulse duration-10000" />
      <div className="absolute bottom-[-20%] right-[-20%] w-[60%] h-[60%] rounded-full bg-teal-500/10 blur-[120px] pointer-events-none animate-pulse duration-10000" />

      {/* Grid Pattern overlay */}
      <div className="absolute inset-0 bg-[linear-gradient(to_right,#0f172a_1px,transparent_1px),linear-gradient(to_bottom,#0f172a_1px,transparent_1px)] bg-[size:4rem_4rem] [mask-image:radial-gradient(ellipse_60%_50%_at_50%_0%,#000_70%,transparent_100%)] opacity-40 pointer-events-none" />

      <div className="z-10 w-full max-w-md px-4">
        {/* Brand Logo Header */}
        <div className="flex flex-col items-center mb-8">
          <div className="flex items-center justify-center w-12 h-12 rounded-xl bg-gradient-to-tr from-indigo-500 to-teal-400 p-[1.5px] shadow-lg shadow-indigo-500/20 mb-3">
            <div className="w-full h-full bg-slate-950 rounded-[10px] flex items-center justify-center">
              <ShieldCheck className="w-6 h-6 text-teal-400" />
            </div>
          </div>
          <h1 className="text-3xl font-extrabold tracking-tight bg-clip-text text-transparent bg-gradient-to-r from-white via-slate-200 to-slate-400">
            Label B2B Portal
          </h1>
          <p className="text-sm text-slate-400 mt-1">
            Access your dashboard and orders
          </p>
        </div>

        {/* Glass Login Card */}
        <div className="backdrop-blur-md bg-slate-900/60 border border-slate-800 rounded-2xl shadow-2xl p-8 relative">
          <form action={formAction} className="space-y-6">
            {/* Global/Status Messages */}
            {errorParam === 'disabled' && (
              <div className="flex items-center gap-3 p-3 bg-rose-500/10 border border-rose-500/20 text-rose-400 rounded-lg text-sm">
                <AlertCircle className="w-4 h-4 shrink-0" />
                <p>Your account has been disabled. Please contact support.</p>
              </div>
            )}
            {errorParam === 'no_profile' && (
              <div className="flex items-center gap-3 p-3 bg-amber-500/10 border border-amber-500/20 text-amber-400 rounded-lg text-sm">
                <AlertCircle className="w-4 h-4 shrink-0" />
                <p>Account profile could not be found. Please register again.</p>
              </div>
            )}
            {state?.errors?.global && (
              <div className="flex items-center gap-3 p-3 bg-rose-500/10 border border-rose-500/20 text-rose-400 rounded-lg text-sm animate-shake">
                <AlertCircle className="w-4 h-4 shrink-0" />
                <p>{state.errors.global[0]}</p>
              </div>
            )}

            {/* Email Field */}
            <div className="space-y-2">
              <Label htmlFor="email" className="text-slate-300 font-medium">
                Email Address
              </Label>
              <div className="relative">
                <Input
                  id="email"
                  name="email"
                  type="email"
                  placeholder="name@company.com"
                  autoComplete="email"
                  className="pl-10 bg-slate-950/60 border-slate-800 focus:border-indigo-500 focus:ring-indigo-500 text-white placeholder-slate-500 h-11"
                  required
                />
                <Mail className="absolute left-3.5 top-3.5 w-4 h-4 text-slate-500" />
              </div>
              {state?.errors?.email && (
                <p className="text-xs text-rose-400 mt-1">{state.errors.email[0]}</p>
              )}
            </div>

            {/* Password Field */}
            <div className="space-y-2">
              <div className="flex justify-between items-center">
                <Label htmlFor="password" className="text-slate-300 font-medium">
                  Password
                </Label>
                <Link
                  href="/forgot-password"
                  className="text-xs text-indigo-400 hover:text-indigo-300 transition-colors"
                >
                  Forgot Password?
                </Link>
              </div>
              <div className="relative">
                <Input
                  id="password"
                  name="password"
                  type="password"
                  placeholder="••••••••"
                  autoComplete="current-password"
                  className="pl-10 bg-slate-950/60 border-slate-800 focus:border-indigo-500 focus:ring-indigo-500 text-white placeholder-slate-500 h-11"
                  required
                />
                <KeyRound className="absolute left-3.5 top-3.5 w-4 h-4 text-slate-500" />
              </div>
              {state?.errors?.password && (
                <p className="text-xs text-rose-400 mt-1">{state.errors.password[0]}</p>
              )}
            </div>

            {/* Login Button */}
            <Button
              type="submit"
              disabled={isPending}
              className="w-full h-11 bg-gradient-to-r from-indigo-500 to-teal-500 hover:from-indigo-600 hover:to-teal-600 text-white font-semibold rounded-xl shadow-lg shadow-indigo-500/20 transition-all duration-300 transform active:scale-95 disabled:opacity-50 disabled:scale-100"
            >
              {isPending ? 'Signing In...' : 'Sign In'}
            </Button>
          </form>

          {/* Footer Registration Prompt */}
          <div className="text-center mt-6 pt-6 border-t border-slate-800/80 text-sm text-slate-400">
            Need an account?{' '}
            <Link
              href="/register"
              className="font-semibold text-teal-400 hover:text-teal-300 transition-colors underline underline-offset-4"
            >
              Register here
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}
