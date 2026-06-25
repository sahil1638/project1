'use client';

import * as React from 'react';
import { X, CheckCircle2, AlertCircle, AlertTriangle, Info } from '@/components/icons';
import { cn } from '@/lib/utils';

export type ToastType = 'success' | 'error' | 'warning' | 'info';

export interface ToastProps {
  id: string;
  type?: ToastType;
  title?: string;
  message: string;
  duration?: number;
  onClose: (id: string) => void;
}

export function Toast({ id, type = 'info', title, message, onClose }: ToastProps) {
  const icons = {
    success: <CheckCircle2 className="w-5 h-5 text-emerald-500" />,
    error: <AlertCircle className="w-5 h-5 text-rose-500" />,
    warning: <AlertTriangle className="w-5 h-5 text-amber-500" />,
    info: <Info className="w-5 h-5 text-sky-500" />,
  };

  const borders = {
    success: 'border-emerald-200/60 bg-emerald-50/90 shadow-emerald-500/5',
    error: 'border-rose-200/60 bg-rose-50/90 shadow-rose-500/5',
    warning: 'border-amber-200/60 bg-amber-50/90 shadow-amber-500/5',
    info: 'border-sky-200/60 bg-sky-50/90 shadow-sky-500/5',
  };

  return (
    <div
      className={cn(
        'w-full max-w-sm border rounded-xl p-4 shadow-xl backdrop-blur-md flex gap-3 transition-all duration-300 animate-in fade-in slide-in-from-top-4 duration-300',
        borders[type]
      )}
    >
      <div className="flex-shrink-0 mt-0.5">{icons[type]}</div>
      <div className="flex-1 space-y-1">
        {title && <h3 className="font-semibold text-sm text-slate-850">{title}</h3>}
        <p className="text-xs text-slate-600 leading-relaxed">{message}</p>
      </div>
      <button
        onClick={() => onClose(id)}
        className="flex-shrink-0 self-start p-1 rounded-lg text-slate-400 hover:text-slate-700 hover:bg-slate-200/50 transition-colors"
        aria-label="Close notification"
        data-tooltip="Close"
      >
        <X className="w-4 h-4" />
      </button>
    </div>
  );
}
