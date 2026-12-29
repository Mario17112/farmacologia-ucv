import React, { useState } from 'react';
import {
  AlertCircle,
  CheckCircle2,
  KeyRound,
  Loader2,
  ShieldCheck,
  Smartphone,
  Stethoscope,
  User,
} from 'lucide-react';
import { validateAccessCode } from '../services/license';
import type { StoredLicense } from '../types/course';

interface ActivationScreenProps {
  deviceId: string;
  initialMessage?: string | null;
  onActivated: (license: StoredLicense) => void;
}

export const ActivationScreen: React.FC<ActivationScreenProps> = ({
  deviceId,
  initialMessage,
  onActivated,
}) => {
  const [alumno, setAlumno] = useState('');
  const [codigo, setCodigo] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(initialMessage ?? null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const cleanedCode = codigo.trim().toUpperCase();
    if (!cleanedCode) {
      setError('Ingresa tu código de acceso para continuar.');
      return;
    }

    setSubmitting(true);
    setError(null);

    const result = await validateAccessCode({
      codigo: cleanedCode,
      device_id: deviceId,
      alumno: alumno.trim(),
    });

    setSubmitting(false);

    if (result.ok) {
      onActivated({
        codigo: cleanedCode,
        alumno: alumno.trim(),
        validatedAt: new Date().toISOString(),
        mensaje: result.mensaje,
      });
    } else {
      setError(result.mensaje);
    }
  };

  return (
    <div className="min-h-screen bg-slate-50 flex flex-col justify-between relative overflow-hidden">
      {/* Subtle clinical-academic decorative top band */}
      <div
        aria-hidden="true"
        className="absolute inset-x-0 top-0 h-64 bg-gradient-to-br from-crimson-800 via-crimson-900 to-slate-900 pointer-events-none"
      />
      <div
        aria-hidden="true"
        className="absolute top-12 right-[-60px] w-72 h-72 rounded-full bg-clinical-500/15 blur-3xl pointer-events-none"
      />

      <main className="relative z-10 flex-1 flex items-center justify-center px-4 py-10 sm:py-16">
        <div className="w-full max-w-md">
          {/* Institutional Header */}
          <div className="text-center mb-7">
            <div className="inline-flex items-center justify-center w-16 h-16 rounded-2xl bg-white/10 backdrop-blur-md border border-white/20 shadow-lg mb-4">
              <Stethoscope className="w-8 h-8 text-clinical-300" />
            </div>
            <p className="text-xs font-semibold uppercase tracking-[0.2em] text-clinical-200 mb-1.5">
              Escuela Profesional de Nutrición · UCV
            </p>
            <h1 className="font-display text-2xl sm:text-3xl font-bold text-white leading-tight">
              Farmacología e Interacciones Alimentarias
            </h1>
          </div>

          {/* Activation Card */}
          <div className="bg-white rounded-2xl shadow-xl shadow-slate-900/10 border border-slate-200/80 overflow-hidden">
            <div className="px-6 pt-6 pb-4 border-b border-slate-100 bg-slate-50/70">
              <div className="flex items-center gap-2.5">
                <div className="w-9 h-9 rounded-xl bg-crimson-50 text-crimson-800 flex items-center justify-center shrink-0">
                  <ShieldCheck className="w-5 h-5" />
                </div>
                <div>
                  <h2 className="font-display text-base font-bold text-slate-900">
                    Activación de Licencia Académica
                  </h2>
                  <p className="text-xs text-slate-500">
                    Código personal válido para este dispositivo
                  </p>
                </div>
              </div>
            </div>

            <form onSubmit={handleSubmit} className="p-6 space-y-5">
              {error && (
                <div
                  role="alert"
                  className="flex items-start gap-2.5 p-3.5 rounded-xl bg-crimson-50 border border-crimson-200 text-crimson-900 text-sm"
                >
                  <AlertCircle className="w-4 h-4 text-crimson-700 shrink-0 mt-0.5" />
                  <span className="leading-snug">{error}</span>
                </div>
              )}

              <div>
                <label
                  htmlFor="alumno-input"
                  className="block text-sm font-medium text-slate-700 mb-1.5"
                >
                  Nombre del alumno{' '}
                  <span className="text-slate-400 font-normal">(opcional)</span>
                </label>
                <div className="relative">
                  <User className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                  <input
                    id="alumno-input"
                    type="text"
                    value={alumno}
                    onChange={(e) => setAlumno(e.target.value)}
                    placeholder="Ej. María Fernanda Torres"
                    autoComplete="name"
                    disabled={submitting}
                    className="w-full pl-10 pr-4 py-2.5 rounded-xl border border-slate-300 bg-white text-slate-900 placeholder:text-slate-400 text-sm focus:outline-none focus:ring-2 focus:ring-clinical-600/25 focus:border-clinical-600 transition"
                  />
                </div>
              </div>

              <div>
                <label
                  htmlFor="codigo-input"
                  className="block text-sm font-medium text-slate-700 mb-1.5"
                >
                  Código de acceso <span className="text-crimson-700">*</span>
                </label>
                <div className="relative">
                  <KeyRound className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                  <input
                    id="codigo-input"
                    type="text"
                    value={codigo}
                    onChange={(e) => setCodigo(e.target.value.toUpperCase())}
                    placeholder="FARMA-2027-XXXX"
                    autoCapitalize="characters"
                    autoComplete="off"
                    spellCheck={false}
                    required
                    disabled={submitting}
                    className="w-full pl-10 pr-4 py-2.5 rounded-xl border border-slate-300 bg-white text-slate-900 placeholder:text-slate-400 text-sm font-mono tracking-wider uppercase focus:outline-none focus:ring-2 focus:ring-crimson-700/20 focus:border-crimson-700 transition"
                  />
                </div>
                <p className="mt-1.5 text-xs text-slate-500">
                  Tu licencia se vinculará automáticamente a este navegador o dispositivo.
                </p>
              </div>

              <button
                type="submit"
                disabled={submitting}
                className="w-full py-3 px-4 rounded-xl bg-crimson-800 hover:bg-crimson-900 active:scale-[0.99] disabled:opacity-65 disabled:cursor-not-allowed text-white font-semibold text-sm shadow-sm shadow-crimson-900/20 transition flex items-center justify-center gap-2 cursor-pointer"
              >
                {submitting ? (
                  <>
                    <Loader2 className="w-4 h-4 animate-spin" />
                    Validando código...
                  </>
                ) : (
                  <>
                    <CheckCircle2 className="w-4 h-4" />
                    Activar y acceder al curso
                  </>
                )}
              </button>
            </form>

            <div className="px-6 py-3.5 bg-slate-50 border-t border-slate-100 flex items-center justify-between text-[11px] text-slate-500">
              <span className="inline-flex items-center gap-1.5">
                <Smartphone className="w-3.5 h-3.5 text-clinical-700" />
                ID de dispositivo
              </span>
              <code className="font-mono text-slate-600 bg-slate-200/70 px-2 py-0.5 rounded">
                {deviceId.slice(0, 8)}…{deviceId.slice(-4)}
              </code>
            </div>
          </div>
        </div>
      </main>

      <footer className="relative z-10 text-center py-4 px-4 text-xs text-slate-500">
        Universidad César Vallejo · Material de apoyo académico clínico-nutricional
      </footer>
    </div>
  );
};
