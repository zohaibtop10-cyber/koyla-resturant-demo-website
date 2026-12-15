import React from 'react';
import { CheckCircle2, AlertCircle, Sparkles } from 'lucide-react';

export default function ToastStack({ toasts }) {
  if (!toasts || toasts.length === 0) return null;

  return (
    <div className="fixed bottom-6 left-4 sm:left-6 z-[95] flex flex-col gap-2.5 pointer-events-none">
      {toasts.map((toast) => {
        const borderClass =
          toast.type === 'success'
            ? 'border-emerald-500/60'
            : toast.type === 'error'
            ? 'border-red-500/60'
            : 'border-tangerine-500/60';

        const icon =
          toast.type === 'success' ? (
            <CheckCircle2 className="w-4 h-4 shrink-0 text-emerald-400" />
          ) : toast.type === 'error' ? (
            <AlertCircle className="w-4 h-4 shrink-0 text-red-400" />
          ) : (
            <Sparkles className="w-4 h-4 shrink-0 text-tangerine-400" />
          );

        return (
          <div
            key={toast.id}
            className={`pointer-events-auto flex items-center gap-3 px-4 py-3 rounded-2xl bg-obsidian-900/95 backdrop-blur-md border ${borderClass} shadow-2xl text-xs sm:text-sm font-medium text-white transition-all duration-300 animate-in slide-in-from-bottom-2`}
          >
            {icon}
            <span>{toast.message}</span>
          </div>
        );
      })}
    </div>
  );
}
