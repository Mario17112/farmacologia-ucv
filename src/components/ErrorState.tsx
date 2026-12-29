import React from 'react';
import { LogOut, RefreshCw, WifiOff } from 'lucide-react';

interface ErrorStateProps {
  message: string;
  onRetry: () => void;
  onLogout: () => void;
}

export const ErrorState: React.FC<ErrorStateProps> = ({ message, onRetry, onLogout }) => {
  return (
    <div className="min-h-screen bg-slate-50 flex items-center justify-center px-4 py-10">
      <div className="w-full max-w-md bg-white rounded-2xl border border-slate-200 shadow-sm p-7 text-center">
        <div className="inline-flex items-center justify-center w-14 h-14 rounded-2xl bg-crimson-50 text-crimson-700 mb-4">
          <WifiOff className="w-7 h-7" />
        </div>
        <h2 className="font-display text-lg font-bold text-slate-900 mb-2">
          No pudimos cargar el contenido
        </h2>
        <p className="text-sm text-slate-600 leading-relaxed mb-6">{message}</p>

        <div className="flex flex-col sm:flex-row gap-2.5">
          <button
            type="button"
            onClick={onRetry}
            className="flex-1 inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl bg-crimson-800 hover:bg-crimson-900 text-white text-sm font-semibold transition cursor-pointer"
          >
            <RefreshCw className="w-4 h-4" />
            Reintentar
          </button>
          <button
            type="button"
            onClick={onLogout}
            className="inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl border border-slate-200 hover:bg-slate-50 text-slate-700 text-sm font-medium transition cursor-pointer"
          >
            <LogOut className="w-4 h-4" />
            Cambiar código
          </button>
        </div>
      </div>
    </div>
  );
};
