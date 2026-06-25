'use client';

import { logoutAction } from '@/features/auth/actions';
import { Button } from '@/components/ui/button';
import { Hourglass, ArrowLeft } from '@/components/icons';

export function PendingApprovalClient() {
  const handleBackToLogin = async () => {
    await logoutAction();
  };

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
          
          <div className="text-center">
            {/* Hourglass Icon with Gradient glow */}
            <div className="mx-auto flex items-center justify-center w-16 h-16 rounded-full bg-gradient-to-tr from-amber-500 to-amber-300 p-[1.5px] shadow-lg shadow-amber-500/15 mb-6">
              <div className="w-full h-full bg-white rounded-full flex items-center justify-center">
                <Hourglass className="w-7 h-7 text-amber-500 animate-spin duration-3000" />
              </div>
            </div>

            <h2 className="text-xl font-bold text-slate-850 mb-3 font-heading">
              Registration Under Review
            </h2>
            
            <p className="text-slate-600 text-sm leading-relaxed mb-8">
              Thank you for registering! Your business details are being verified by our administration team. 
              Once approved, you will receive an in-app/email notification and will be able to access the B2B catalog and placing orders.
            </p>

            {/* Action Button */}
            <Button
              onClick={handleBackToLogin}
              className="w-full h-11 bg-slate-900 hover:bg-slate-800 text-white font-semibold rounded-xl shadow-sm hover:shadow transition-all duration-200 active:scale-98 flex items-center justify-center gap-2 cursor-pointer"
            >
              <ArrowLeft className="w-4 h-4 text-white" />
              Return to Login Screen
            </Button>
          </div>
        </div>
      </div>
    </div>
  );
}
