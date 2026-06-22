import { Loader2 } from 'lucide-react';

export default function GlobalLoading() {
  return (
    <div className="relative min-h-screen flex flex-col items-center justify-center bg-slate-950 text-white font-sans">
      {/* Background Glows */}
      <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[300px] h-[300px] rounded-full bg-indigo-500/10 blur-[100px] pointer-events-none" />

      <div className="z-10 flex flex-col items-center gap-4">
        <Loader2 className="w-10 h-10 text-teal-400 animate-spin" />
        <p className="text-slate-400 text-sm font-medium tracking-wide animate-pulse">
          Loading resources...
        </p>
      </div>
    </div>
  );
}
