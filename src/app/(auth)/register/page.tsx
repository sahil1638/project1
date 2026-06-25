import { RegisterClient } from './RegisterClient';
import { Suspense } from 'react';

export const metadata = {
  title: 'Register | Label B2B',
  description: 'Request a B2B partner account to start placing orders.',
  alternates: {
    canonical: '/register',
  },
};

export default function RegisterPage() {
  return (
    <Suspense fallback={
      <div className="min-h-screen w-full flex items-center justify-center bg-slate-50 font-sans">
        <div className="text-sm text-slate-500 font-medium">Loading…</div>
      </div>
    }>
      <RegisterClient />
    </Suspense>
  );
}
