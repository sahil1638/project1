import { ResetPasswordClient } from './ResetPasswordClient';
import { Suspense } from 'react';

export const metadata = {
  title: 'Reset Password | Label B2B',
  description: 'Choose a new security password for your B2B account.',
  alternates: {
    canonical: '/reset-password',
  },
};

export default function ResetPasswordPage() {
  return (
    <Suspense fallback={
      <div className="min-h-screen w-full flex items-center justify-center bg-slate-50 font-sans">
        <div className="text-sm text-slate-500 font-medium">Loading…</div>
      </div>
    }>
      <ResetPasswordClient />
    </Suspense>
  );
}
