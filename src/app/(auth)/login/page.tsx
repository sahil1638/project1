import { LoginClient } from './LoginClient';
import { Suspense } from 'react';

export const metadata = {
  title: 'Sign In | Label B2B',
  description: 'Sign in to access your B2B dashboard.',
  alternates: {
    canonical: '/login',
  },
};

export default function LoginPage() {
  return (
    <Suspense fallback={
      <div className="min-h-screen w-full flex items-center justify-center bg-slate-50 font-sans">
        <div className="text-sm text-slate-500 font-medium">Loading…</div>
      </div>
    }>
      <LoginClient />
    </Suspense>
  );
}
