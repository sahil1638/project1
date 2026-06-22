'use client';

import { useActionState, useState } from 'react';
import Link from 'next/link';
import { registerCustomerAction } from '@/features/auth/actions';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { User, Phone, Building2, Landmark, Mail, KeyRound, AlertCircle, ShieldCheck } from 'lucide-react';

export default function RegisterPage() {
  const [state, formAction, isPending] = useActionState(registerCustomerAction, undefined);
  const [gstVal, setGstVal] = useState('');

  const handleGstChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setGstVal(e.target.value.toUpperCase());
  };

  return (
    <div className="relative min-h-screen flex items-center justify-center bg-slate-950 overflow-hidden py-12 px-4 font-sans">
      {/* Background Glows */}
      <div className="absolute top-[-20%] right-[-20%] w-[60%] h-[60%] rounded-full bg-teal-500/10 blur-[120px] pointer-events-none animate-pulse duration-10000" />
      <div className="absolute bottom-[-20%] left-[-20%] w-[60%] h-[60%] rounded-full bg-indigo-500/10 blur-[120px] pointer-events-none animate-pulse duration-10000" />

      {/* Grid Overlay */}
      <div className="absolute inset-0 bg-[linear-gradient(to_right,#0f172a_1px,transparent_1px),linear-gradient(to_bottom,#0f172a_1px,transparent_1px)] bg-[size:4rem_4rem] [mask-image:radial-gradient(ellipse_60%_50%_at_50%_100%,#000_70%,transparent_100%)] opacity-40 pointer-events-none" />

      <div className="z-10 w-full max-w-xl">
        {/* Header */}
        <div className="flex flex-col items-center mb-8">
          <div className="flex items-center justify-center w-12 h-12 rounded-xl bg-gradient-to-tr from-indigo-500 to-teal-400 p-[1.5px] shadow-lg shadow-teal-500/20 mb-3">
            <div className="w-full h-full bg-slate-950 rounded-[10px] flex items-center justify-center">
              <ShieldCheck className="w-6 h-6 text-teal-400" />
            </div>
          </div>
          <h1 className="text-3xl font-extrabold tracking-tight bg-clip-text text-transparent bg-gradient-to-r from-white via-slate-200 to-slate-400">
            Create Customer Account
          </h1>
          <p className="text-sm text-slate-400 mt-1">
            Register your business for B2B ordering access
          </p>
        </div>

        {/* Card */}
        <div className="backdrop-blur-md bg-slate-900/60 border border-slate-800 rounded-2xl shadow-2xl p-8">
          <form action={formAction} className="space-y-6">
            {/* Global Errors */}
            {state?.errors?.global && (
              <div className="flex items-center gap-3 p-3 bg-rose-500/10 border border-rose-500/20 text-rose-400 rounded-lg text-sm">
                <AlertCircle className="w-4 h-4 shrink-0" />
                <p>{state.errors.global[0]}</p>
              </div>
            )}

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {/* Full Name */}
              <div className="space-y-2">
                <Label htmlFor="name" className="text-slate-300 font-medium">
                  Contact Name
                </Label>
                <div className="relative">
                  <Input
                    id="name"
                    name="name"
                    type="text"
                    placeholder="John Doe"
                    className="pl-10 bg-slate-950/60 border-slate-800 focus:border-indigo-500 focus:ring-indigo-500 text-white placeholder-slate-500 h-11"
                    required
                  />
                  <User className="absolute left-3.5 top-3.5 w-4 h-4 text-slate-500" />
                </div>
                {state?.errors?.name && (
                  <p className="text-xs text-rose-400 mt-1">{state.errors.name[0]}</p>
                )}
              </div>

              {/* Mobile Number */}
              <div className="space-y-2">
                <Label htmlFor="mobile_number" className="text-slate-300 font-medium">
                  Mobile Number
                </Label>
                <div className="relative">
                  <Input
                    id="mobile_number"
                    name="mobile_number"
                    type="tel"
                    placeholder="+91 98765 43210"
                    className="pl-10 bg-slate-950/60 border-slate-800 focus:border-indigo-500 focus:ring-indigo-500 text-white placeholder-slate-500 h-11"
                    required
                  />
                  <Phone className="absolute left-3.5 top-3.5 w-4 h-4 text-slate-500" />
                </div>
                {state?.errors?.mobile_number && (
                  <p className="text-xs text-rose-400 mt-1">{state.errors.mobile_number[0]}</p>
                )}
              </div>

              {/* Company Name */}
              <div className="space-y-2">
                <Label htmlFor="company_name" className="text-slate-300 font-medium">
                  Company Name
                </Label>
                <div className="relative">
                  <Input
                    id="company_name"
                    name="company_name"
                    type="text"
                    placeholder="Acme Manufacturing Ltd"
                    className="pl-10 bg-slate-950/60 border-slate-800 focus:border-indigo-500 focus:ring-indigo-500 text-white placeholder-slate-500 h-11"
                    required
                  />
                  <Building2 className="absolute left-3.5 top-3.5 w-4 h-4 text-slate-500" />
                </div>
                {state?.errors?.company_name && (
                  <p className="text-xs text-rose-400 mt-1">{state.errors.company_name[0]}</p>
                )}
              </div>

              {/* GST Number */}
              <div className="space-y-2">
                <Label htmlFor="gst_number" className="text-slate-300 font-medium">
                  GST Number
                </Label>
                <div className="relative">
                  <Input
                    id="gst_number"
                    name="gst_number"
                    type="text"
                    value={gstVal}
                    onChange={handleGstChange}
                    placeholder="22AAAAA0000A1Z5"
                    className="pl-10 bg-slate-950/60 border-slate-800 focus:border-indigo-500 focus:ring-indigo-500 text-white placeholder-slate-500 h-11"
                    required
                  />
                  <Landmark className="absolute left-3.5 top-3.5 w-4 h-4 text-slate-500" />
                </div>
                {state?.errors?.gst_number && (
                  <p className="text-xs text-rose-400 mt-1">{state.errors.gst_number[0]}</p>
                )}
              </div>
            </div>

            {/* Email Address */}
            <div className="space-y-2">
              <Label htmlFor="email" className="text-slate-300 font-medium">
                Email Address
              </Label>
              <div className="relative">
                <Input
                  id="email"
                  name="email"
                  type="email"
                  placeholder="procurement@acme.com"
                  className="pl-10 bg-slate-950/60 border-slate-800 focus:border-indigo-500 focus:ring-indigo-500 text-white placeholder-slate-500 h-11"
                  required
                />
                <Mail className="absolute left-3.5 top-3.5 w-4 h-4 text-slate-500" />
              </div>
              {state?.errors?.email && (
                <p className="text-xs text-rose-400 mt-1">{state.errors.email[0]}</p>
              )}
            </div>

            {/* Password */}
            <div className="space-y-2">
              <Label htmlFor="password" className="text-slate-300 font-medium">
                Create Password
              </Label>
              <div className="relative">
                <Input
                  id="password"
                  name="password"
                  type="password"
                  placeholder="At least 8 characters"
                  className="pl-10 bg-slate-950/60 border-slate-800 focus:border-indigo-500 focus:ring-indigo-500 text-white placeholder-slate-500 h-11"
                  required
                />
                <KeyRound className="absolute left-3.5 top-3.5 w-4 h-4 text-slate-500" />
              </div>
              {state?.errors?.password && (
                <p className="text-xs text-rose-400 mt-1">{state.errors.password[0]}</p>
              )}
            </div>

            {/* Submit Button */}
            <Button
              type="submit"
              disabled={isPending}
              className="w-full h-11 bg-gradient-to-r from-teal-500 to-indigo-500 hover:from-teal-600 hover:to-indigo-600 text-white font-semibold rounded-xl shadow-lg shadow-teal-500/20 transition-all duration-300 transform active:scale-95 disabled:opacity-50 disabled:scale-100"
            >
              {isPending ? 'Registering Business...' : 'Request B2B Account'}
            </Button>
          </form>

          {/* Footer Back Link */}
          <div className="text-center mt-6 pt-6 border-t border-slate-800/80 text-sm text-slate-400">
            Already have an account?{' '}
            <Link
              href="/login"
              className="font-semibold text-indigo-400 hover:text-indigo-300 transition-colors underline underline-offset-4"
            >
              Sign In
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}
