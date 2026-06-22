'use client';

import { logoutAction } from '@/features/auth/actions';
import { Button } from '@/components/ui/button';
import { Hourglass, ArrowLeft, ShieldAlert } from 'lucide-react';

export default function PendingApprovalPage() {
  const handleBackToLogin = async () => {
    await logoutAction();
  };

  return (
    <div className="relative min-h-screen flex items-center justify-center bg-slate-950 overflow-hidden font-sans">
      {/* Background Glows */}
      <div className="absolute top-[-20%] left-[-20%] w-[60%] h-[60%] rounded-full bg-amber-500/10 blur-[120px] pointer-events-none animate-pulse duration-10000" />
      <div className="absolute bottom-[-20%] right-[-20%] w-[60%] h-[60%] rounded-full bg-slate-500/10 blur-[120px] pointer-events-none animate-pulse duration-10000" />

      {/* Grid Pattern */}
      <div className="absolute inset-0 bg-[linear-gradient(to_right,#0f172a_1px,transparent_1px),linear-gradient(to_bottom,#0f172a_1px,transparent_1px)] bg-[size:4rem_4rem] [mask-image:radial-gradient(ellipse_60%_50%_at_50%_40%,#000_70%,transparent_100%)] opacity-35 pointer-events-none" />

      <div className="z-10 w-full max-w-md px-4">
        <div className="backdrop-blur-md bg-slate-900/60 border border-slate-800 rounded-2xl shadow-2xl p-8 text-center">
          {/* Hourglass Icon with Gradient glow */}
          <div className="mx-auto flex items-center justify-center w-16 h-16 rounded-full bg-gradient-to-tr from-amber-500 to-amber-300 p-[1.5px] shadow-lg shadow-amber-500/15 mb-6">
            <div className="w-full h-full bg-slate-950 rounded-full flex items-center justify-center">
              <Hourglass className="w-7 h-7 text-amber-400 animate-spin duration-3000" />
            </div>
          </div>

          <h1 className="text-2xl font-extrabold tracking-tight text-white mb-3">
            Registration Under Review
          </h1>
          
          <p className="text-slate-300 text-sm leading-relaxed mb-6">
            Thank you for registering! Your business details are being verified by our administration team. 
            Once approved, you will receive an in-app/email notification and will be able to access the B2B catalog and placing orders.
          </p>

          {/* Info Banner */}
          <div className="flex items-start gap-3 p-4 bg-slate-950/60 border border-slate-800 rounded-xl text-left text-xs text-slate-400 mb-8">
            <ShieldAlert className="w-4 h-4 text-amber-400 shrink-0 mt-0.5" />
            <div>
              <span className="font-semibold text-slate-300">GSTIN Verification:</span> We verify GST numbers against official manufacturing registrations to ensure B2B account security. This manual audit typically completes within 1-2 business days.
            </div>
          </div>

          {/* Action Button */}
          <Button
            onClick={handleBackToLogin}
            variant="outline"
            className="w-full h-11 border-slate-800 bg-slate-950/40 text-slate-300 hover:bg-slate-900 hover:text-white rounded-xl flex items-center justify-center gap-2 transition-all"
          >
            <ArrowLeft className="w-4 h-4" />
            Return to Login Screen
          </Button>
        </div>
      </div>
    </div>
  );
}
