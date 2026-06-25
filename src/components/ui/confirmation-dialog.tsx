import * as React from 'react';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogTitle,
} from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { AlertTriangle, Trash2, Info } from '@/components/icons';
import { cn } from '@/lib/utils';

export interface ConfirmationDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  title: string;
  description: string;
  confirmText?: string;
  cancelText?: string;
  onConfirm: () => void;
  variant?: 'danger' | 'warning' | 'info';
  isPending?: boolean;
}

export function ConfirmationDialog({
  open,
  onOpenChange,
  title,
  description,
  confirmText = 'Confirm',
  cancelText = 'Cancel',
  onConfirm,
  variant = 'info',
  isPending = false,
}: ConfirmationDialogProps) {
  // Determine variant-specific colors and icons
  const iconMap = {
    danger: <Trash2 className="w-6 h-6 text-rose-600" />,
    warning: <AlertTriangle className="w-6 h-6 text-amber-600" />,
    info: <Info className="w-6 h-6 text-indigo-600" />,
  };

  const bgIconMap = {
    danger: 'bg-rose-50 border-rose-100',
    warning: 'bg-amber-50 border-amber-100',
    info: 'bg-indigo-50 border-indigo-100',
  };

  const buttonMap = {
    danger: 'bg-rose-600 hover:bg-rose-700 text-white focus-visible:ring-rose-500/20',
    warning: 'bg-amber-600 hover:bg-amber-700 text-white focus-visible:ring-amber-500/20',
    info: 'bg-slate-900 hover:bg-slate-800 text-white focus-visible:ring-slate-900/10',
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent showCloseButton={false} className="max-w-[500px] p-7 sm:p-8 rounded-3xl border border-slate-150 shadow-[0_20px_50px_rgba(15,23,42,0.08)] bg-white">
        <div className="flex flex-col items-center text-center gap-5">
          <div className={cn("p-3 rounded-full border flex items-center justify-center h-12 w-12 shadow-sm", bgIconMap[variant])}>
            {iconMap[variant]}
          </div>
          
          <div className="space-y-2">
            <DialogTitle className="text-slate-900 font-bold text-lg font-heading tracking-tight">
              {title}
            </DialogTitle>
            <DialogDescription className="text-sm text-slate-500 leading-relaxed font-medium px-2">
              {description}
            </DialogDescription>
          </div>
          
          <DialogFooter className="mt-2 w-full flex gap-3 justify-center sm:flex-row flex-col-reverse bg-transparent border-t-0 p-0 -mx-0 -mb-0">
            <Button
              variant="outline"
              disabled={isPending}
              onClick={() => onOpenChange(false)}
              className="border-slate-200 text-slate-600 hover:bg-slate-50 rounded-xl font-semibold text-xs h-10 px-5 transition-all duration-150 cursor-pointer sm:flex-1"
            >
              {cancelText}
            </Button>
            <Button
              onClick={() => {
                onConfirm();
              }}
              disabled={isPending}
              className={cn("rounded-xl font-semibold text-xs h-10 px-5 flex items-center justify-center gap-1.5 transition-all duration-150 cursor-pointer sm:flex-1", buttonMap[variant])}
            >
              {isPending ? 'Processing...' : confirmText}
            </Button>
          </DialogFooter>
        </div>
      </DialogContent>
    </Dialog>
  );
}
