'use client';

import { useEffect } from 'react';
import { Button } from '@/components/ui/button';
import { AlertTriangle, RotateCcw } from '@/components/icons';

interface ErrorProps {
  error: Error & { digest?: string };
  reset: () => void;
}

export default function GlobalError({ error, reset }: ErrorProps) {
  useEffect(() => {
    // Proactively log errors to monitoring service in production (e.g. Sentry)
    console.error('Unhandled app error caught by boundary:', error);
  }, [error]);

  return (
    <div className="relative min-h-screen flex flex-col items-center justify-center bg-slate-950 text-white font-sans px-4">
      {/* Background Glows */}
      <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[350px] h-[350px] rounded-full bg-rose-500/5 blur-[120px] pointer-events-none" />

      <div className="z-10 w-full max-w-md bg-slate-900/60 border border-slate-800 backdrop-blur-md rounded-2xl p-8 text-center shadow-2xl">
        <div className="mx-auto flex items-center justify-center w-12 h-12 rounded-xl bg-rose-500/10 border border-rose-500/20 text-rose-400 mb-6">
          <AlertTriangle className="w-6 h-6" />
        </div>

        <h1 className="text-xl font-bold tracking-tight mb-2">
          Something went wrong
        </h1>
        
        <p className="text-slate-400 text-sm leading-relaxed mb-8">
          {error.message || 'An unexpected server or runtime error occurred while processing this request.'}
        </p>

        <div className="flex gap-4">
          <Button
            onClick={() => window.location.reload()}
            variant="outline"
            className="flex-1 h-11 border-slate-800 bg-slate-950/40 text-slate-300 hover:bg-slate-900 hover:text-white"
          >
            Refresh Page
          </Button>
          
          <Button
            onClick={reset}
            className="flex-1 h-11 bg-gradient-to-r from-rose-500 to-rose-600 hover:from-rose-600 hover:to-rose-700 text-white flex items-center justify-center gap-2"
          >
            <RotateCcw className="w-4 h-4" />
            Try Again
          </Button>
        </div>
      </div>
    </div>
  );
}
