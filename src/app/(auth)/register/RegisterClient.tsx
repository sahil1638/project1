'use client';

import { useActionState, useState, useEffect } from 'react';
import Link from 'next/link';
import { registerCustomerAction } from '@/features/auth/actions';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { User, Phone, Building2, Landmark, Mail, KeyRound, AlertCircle, ArrowRight } from '@/components/icons';

export function RegisterClient() {
  const [state, formAction, isPending] = useActionState(registerCustomerAction, undefined);
  const [name, setName] = useState('');
  const [mobileNumber, setMobileNumber] = useState('');
  const [companyName, setCompanyName] = useState('');
  const [gstVal, setGstVal] = useState('');
  const [email, setEmail] = useState('');

  useEffect(() => {
    if (state?.fields) {
      if (state.fields.name) setName(state.fields.name);
      if (state.fields.mobile_number) setMobileNumber(state.fields.mobile_number);
      if (state.fields.company_name) setCompanyName(state.fields.company_name);
      if (state.fields.gst_number) setGstVal(state.fields.gst_number);
      if (state.fields.email) setEmail(state.fields.email);
    }
  }, [state?.fields]);

  const handleGstChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setGstVal(e.target.value.toUpperCase());
  };

  return (
    <div className="min-h-screen w-full flex items-center justify-center bg-slate-50 font-sans relative overflow-hidden py-6 px-4 sm:px-6 lg:px-8">
      {/* Technical neutral grid background (no blue glows) */}
      <div className="absolute inset-0 bg-[linear-gradient(to_right,#e2e8f0_1px,transparent_1px),linear-gradient(to_bottom,#e2e8f0_1px,transparent_1px)] bg-[size:3rem_3rem] [mask-image:radial-gradient(ellipse_60%_50%_at_50%_50%,#000_70%,transparent_100%)] opacity-30 pointer-events-none" />
      <div className="noise-overlay" />

      {/* Main Container */}
      <div className="w-full max-w-xl z-10 animate-in fade-in slide-in-from-bottom-4 duration-500">
        {/* Top Brand Title */}
        <div className="flex flex-col items-center mb-4">
          <h1 className="text-2xl font-extrabold uppercase tracking-widest font-heading text-slate-900">
            Label B2B
          </h1>
        </div>

        {/* Card Body */}
        <div className="bg-white border border-slate-200/80 rounded-3xl p-6 sm:p-8 shadow-[0_20px_50px_rgba(15,23,42,0.06)] relative overflow-hidden">
          <div className="absolute top-0 inset-x-0 h-1 bg-gradient-to-r from-slate-800 via-slate-500 to-slate-800" />
          
          <header className="mb-5 text-center">
            <h2 className="text-xl font-bold text-slate-850 font-heading">
              Create Customer Account
            </h2>
            <p className="text-xs text-slate-655 mt-1.5 leading-relaxed font-medium">
              Request a B2B partner account to start placing orders.
            </p>
          </header>

          <form action={formAction} className="space-y-4">
            {/* Global Errors */}
            {state?.errors?.global && (
              <div className="flex items-center gap-3 p-3 bg-rose-50 border border-rose-100 text-rose-800 rounded-2xl text-xs animate-shake">
                <AlertCircle className="w-4 h-4 shrink-0 text-rose-500" />
                <p className="font-medium">{state.errors.global[0]}</p>
              </div>
            )}

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {/* Contact Name */}
              <div className="space-y-1">
                <Label htmlFor="name" className="text-slate-900 font-bold text-xs uppercase tracking-wider block">
                  Contact Name
                </Label>
                <div className="relative">
                  <Input
                    id="name"
                    name="name"
                    type="text"
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    placeholder="John Doe"
                    className="pl-10 bg-slate-50/50 border-slate-200 focus-visible:ring-slate-900/10 focus-visible:border-slate-800 text-slate-800 placeholder-slate-400/70 h-10 rounded-xl transition-all"
                    required
                  />
                  <User className="absolute left-3.5 top-3 w-4 h-4 text-slate-400" />
                </div>
                {state?.errors?.name && (
                  <p className="text-xs text-rose-500 mt-0.5">{state.errors.name[0]}</p>
                )}
              </div>

              {/* Mobile Number */}
              <div className="space-y-1">
                <Label htmlFor="mobile_number" className="text-slate-900 font-bold text-xs uppercase tracking-wider block">
                  Mobile Number
                </Label>
                <div className="relative">
                  <Input
                    id="mobile_number"
                    name="mobile_number"
                    type="tel"
                    value={mobileNumber}
                    onChange={(e) => setMobileNumber(e.target.value)}
                    placeholder="+91 98765 43210"
                    className="pl-10 bg-slate-50/50 border-slate-200 focus-visible:ring-slate-900/10 focus-visible:border-slate-800 text-slate-800 placeholder-slate-400/70 h-10 rounded-xl transition-all"
                    required
                  />
                  <Phone className="absolute left-3.5 top-3 w-4 h-4 text-slate-400" />
                </div>
                {state?.errors?.mobile_number && (
                  <p className="text-xs text-rose-500 mt-0.5">{state.errors.mobile_number[0]}</p>
                )}
              </div>

              {/* Company Name */}
              <div className="space-y-1">
                <Label htmlFor="company_name" className="text-slate-900 font-bold text-xs uppercase tracking-wider block">
                  Company Name
                </Label>
                <div className="relative">
                  <Input
                    id="company_name"
                    name="company_name"
                    type="text"
                    value={companyName}
                    onChange={(e) => setCompanyName(e.target.value)}
                    placeholder="Acme Manufacturing Ltd"
                    className="pl-10 bg-slate-50/50 border-slate-200 focus-visible:ring-slate-900/10 focus-visible:border-slate-800 text-slate-800 placeholder-slate-400/70 h-10 rounded-xl transition-all"
                    required
                  />
                  <Building2 className="absolute left-3.5 top-3 w-4 h-4 text-slate-400" />
                </div>
                {state?.errors?.company_name && (
                  <p className="text-xs text-rose-500 mt-0.5">{state.errors.company_name[0]}</p>
                )}
              </div>

              {/* GST Number */}
              <div className="space-y-1">
                <Label htmlFor="gst_number" className="text-slate-900 font-bold text-xs uppercase tracking-wider block">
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
                    className="pl-10 bg-slate-50/50 border-slate-200 focus-visible:ring-slate-900/10 focus-visible:border-slate-800 text-slate-800 placeholder-slate-400/70 h-10 rounded-xl transition-all"
                    required
                  />
                  <Landmark className="absolute left-3.5 top-3 w-4 h-4 text-slate-400" />
                </div>
                {state?.errors?.gst_number && (
                  <p className="text-xs text-rose-500 mt-0.5">{state.errors.gst_number[0]}</p>
                )}
              </div>
            </div>

            {/* Email Address */}
            <div className="space-y-1">
              <Label htmlFor="email" className="text-slate-900 font-bold text-xs uppercase tracking-wider block">
                Email Address
              </Label>
              <div className="relative">
                <Input
                  id="email"
                  name="email"
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="procurement@acme.com"
                  className="pl-10 bg-slate-50/50 border-slate-200 focus-visible:ring-slate-900/10 focus-visible:border-slate-800 text-slate-800 placeholder-slate-400/70 h-10 rounded-xl transition-all"
                  required
                />
                <Mail className="absolute left-3.5 top-3 w-4 h-4 text-slate-400" />
              </div>
              {state?.errors?.email && (
                <p className="text-xs text-rose-500 mt-0.5">{state.errors.email[0]}</p>
              )}
            </div>

            {/* Password */}
            <div className="space-y-1">
              <Label htmlFor="password" className="text-slate-900 font-bold text-xs uppercase tracking-wider block">
                Create Password
              </Label>
              <div className="relative">
                <Input
                  id="password"
                  name="password"
                  type="password"
                  placeholder="At least 8 characters"
                  className="pl-10 bg-slate-50/50 border-slate-200 focus-visible:ring-slate-900/10 focus-visible:border-slate-800 text-slate-800 placeholder-slate-400/70 h-10 rounded-xl transition-all"
                  required
                />
                <KeyRound className="absolute left-3.5 top-3 w-4 h-4 text-slate-400" />
              </div>
              {state?.errors?.password && (
                <p className="text-xs text-rose-500 mt-0.5">{state.errors.password[0]}</p>
              )}
            </div>

            {/* Submit Button */}
            <Button
              type="submit"
              disabled={isPending}
              className="w-full h-10 bg-slate-900 hover:bg-slate-800 text-white font-semibold rounded-xl shadow-sm hover:shadow transition-all duration-200 active:scale-98 disabled:opacity-50 disabled:scale-100 flex items-center justify-center gap-2 cursor-pointer"
            >
              <span>{isPending ? 'Requesting Account…' : 'Request B2B Account'}</span>
              <ArrowRight className="w-4 h-4 text-white" />
            </Button>
          </form>

          {/* Footer Back Link */}
          <div className="text-center mt-6 pt-6 border-t border-slate-100 text-xs text-slate-500">
            Already have an account?{' '}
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
