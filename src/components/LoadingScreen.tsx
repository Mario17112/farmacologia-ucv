import React from 'react';
import { Loader2, Stethoscope } from 'lucide-react';

interface LoadingScreenProps {
  message?: string;
}

export const LoadingScreen: React.FC<LoadingScreenProps> = ({
  message = 'Cargando contenidos del curso...',
}) => {
  return (
    <div className="min-h-screen bg-slate-50 flex flex-col items-center justify-center px-6">
      <div className="w-full max-w-sm bg-white rounded-2xl border border-slate-200/80 shadow-sm p-8 text-center">
        <div className="relative inline-flex items-center justify-center w-16 h-16 rounded-2xl bg-crimson-50 text-crimson-800 mb-5">
          <Stethoscope className="w-8 h-8" />
          <span className="absolute -bottom-1 -right-1 w-6 h-6 rounded-full bg-clinical-600 text-white flex items-center justify-center shadow">
            <Loader2 className="w-3.5 h-3.5 animate-spin" />
          </span>
        </div>

        <h2 className="font-display text-lg font-bold text-slate-900 mb-1.5">
          Farmacología UCV
        </h2>
        <p className="text-sm text-slate-500 mb-6">{message}</p>

        <div className="space-y-2.5 text-left">
          <div className="h-2.5 rounded-full bg-slate-100 overflow-hidden">
            <div className="h-full w-2/3 rounded-full bg-gradient-to-r from-crimson-700 to-clinical-600 animate-pulse" />
          </div>
          <div className="flex justify-between text-[11px] text-slate-400">
            <span>Sesiones, vademécum y casos</span>
            <span>Sincronizando CSV</span>
          </div>
        </div>
      </div>
    </div>
  );
};
