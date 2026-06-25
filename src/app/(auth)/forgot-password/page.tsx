import { ForgotPasswordClient } from './ForgotPasswordClient';
import { Suspense } from 'react';

export const metadata = {
  title: 'Forgot Password | Label B2B',
  description: 'Request a password reset link for your B2B account.',
  alternates: {
    canonical: '/forgot-password',
  },
};

export default function ForgotPasswordPage() {
  return (
    <Suspense fallback={
      <div className="min-h-screen w-full flex items-center justify-center bg-slate-50 font-sans">
        <div className="text-sm text-slate-500 font-medium">Loading…</div>
      </div>
    }>
      <ForgotPasswordClient />
    </Suspense>
  );
}
