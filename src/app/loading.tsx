import { Loader2 } from '@/components/icons';

export default function GlobalLoading() {
  return (
    <div className="min-h-screen w-full flex items-center justify-center bg-slate-50 font-sans relative overflow-hidden">
      {/* Technical neutral grid background */}
      <div className="absolute inset-0 bg-[linear-gradient(to_right,#e2e8f0_1px,transparent_1px),linear-gradient(to_bottom,#e2e8f0_1px,transparent_1px)] bg-[size:3rem_3rem] [mask-image:radial-gradient(ellipse_60%_50%_at_50%_50%,#000_70%,transparent_100%)] opacity-30 pointer-events-none" />
      <div className="noise-overlay" />

      <div className="z-10 flex flex-col items-center gap-4 bg-white border border-slate-200/80 rounded-3xl p-8 shadow-[0_20px_50px_rgba(15,23,42,0.06)] relative overflow-hidden min-w-[280px]">
        <div className="absolute top-0 inset-x-0 h-1 bg-gradient-to-r from-slate-800 via-slate-500 to-slate-800" />
        
        <Loader2 className="w-8 h-8 text-slate-800 animate-spin" />
        <p className="text-slate-655 text-xs font-bold uppercase tracking-wider animate-pulse">
          Loading resources...
        </p>
      </div>
    </div>
  );
}
