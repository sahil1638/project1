import { PendingApprovalClient } from './PendingApprovalClient';
import { Suspense } from 'react';

export const metadata = {
  title: 'Pending Approval | Label B2B',
  description: 'Your registration is under review by our administration team.',
  alternates: {
    canonical: '/pending-approval',
  },
};

export default function PendingApprovalPage() {
  return (
    <Suspense fallback={
      <div className="min-h-screen w-full flex items-center justify-center bg-slate-50 font-sans">
        <div className="text-sm text-slate-500 font-medium">Loading…</div>
      </div>
    }>
      <PendingApprovalClient />
    </Suspense>
  );
}
