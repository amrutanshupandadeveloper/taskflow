import React from 'react';
import { AlertCircle, CheckCircle2, X } from 'lucide-react';

export default function Toast({ toast, onClose }) {
  if (!toast) return null;

  const isError = toast.type === 'error';

  return (
    <div className={`fixed bottom-6 right-6 z-50 flex items-center gap-3 max-w-md p-4 rounded-xl border shadow-2xl backdrop-blur-md transition-all duration-300 ${
      isError 
        ? 'bg-rose-950/90 border-rose-700/50 text-rose-200' 
        : 'bg-emerald-950/90 border-emerald-700/50 text-emerald-200'
    }`}>
      {isError ? (
        <AlertCircle className="w-5 h-5 text-rose-400 shrink-0" />
      ) : (
        <CheckCircle2 className="w-5 h-5 text-emerald-400 shrink-0" />
      )}
      
      <div className="flex-1 text-sm">
        <p className="font-semibold">{isError ? 'Error' : 'Success'}</p>
        <p className="text-xs opacity-90 mt-0.5">{toast.message}</p>
      </div>

      <button
        onClick={onClose}
        className="p-1 rounded-lg hover:bg-white/10 transition-colors text-slate-400 hover:text-white"
      >
        <X className="w-4 h-4" />
      </button>
    </div>
  );
}
