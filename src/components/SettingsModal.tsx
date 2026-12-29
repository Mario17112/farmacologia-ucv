import React, { useState } from 'react';
import {
  Check,
  Copy,
  Database,
  Download,
  KeyRound,
  Loader2,
  LogOut,
  RefreshCw,
  ShieldCheck,
  Smartphone,
  User,
  WifiOff,
  X,
} from 'lucide-react';
import type { CourseData, StoredLicense } from '../types/course';
import { formatShortDateTime } from '../utils/text';

interface SettingsModalProps {
  isOpen: boolean;
  onClose: () => void;
  license: StoredLicense;
  deviceId: string;
  courseData: CourseData;
  isRefreshing: boolean;
  isOfflineCache: boolean;
  canInstallPwa: boolean;
  onInstallPwa: () => void;
  onRefreshData: () => Promise<void>;
  onLogout: () => void;
}

export const SettingsModal: React.FC<SettingsModalProps> = ({
  isOpen,
  onClose,
  license,
  deviceId,
  courseData,
  isRefreshing,
  isOfflineCache,
  canInstallPwa,
  onInstallPwa,
  onRefreshData,
  onLogout,
}) => {
  const [copiedDevice, setCopiedDevice] = useState(false);
  const [refreshMessage, setRefreshMessage] = useState<string | null>(null);

  if (!isOpen) return null;

  const handleCopyDevice = async () => {
    try {
      await navigator.clipboard.writeText(deviceId);
      setCopiedDevice(true);
      setTimeout(() => setCopiedDevice(false), 1800);
    } catch {
      // Fallback ignored
    }
  };

  const handleRefresh = async () => {
    setRefreshMessage(null);
    await onRefreshData();
    setRefreshMessage('Datos actualizados desde la base de datos.');
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-slate-900/50 backdrop-blur-[2px] p-0 sm:p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="settings-title"
      onClick={onClose}
    >
      <div
        className="w-full sm:max-w-md bg-white rounded-t-2xl sm:rounded-2xl shadow-2xl border border-slate-200 overflow-hidden max-h-[90vh] flex flex-col"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="px-5 py-4 border-b border-slate-100 flex items-center justify-between bg-slate-50/80">
          <div>
            <h2 id="settings-title" className="font-display text-base font-bold text-slate-900">
              Perfil y Configuración
            </h2>
            <p className="text-xs text-slate-500">Licencia, sincronización y aplicación</p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Cerrar configuración"
            className="p-2 rounded-xl text-slate-500 hover:text-slate-800 hover:bg-slate-200/60 transition cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Body */}
        <div className="p-5 space-y-5 overflow-y-auto">
          {/* Student & License Info */}
          <div className="rounded-xl border border-slate-200 bg-slate-50/70 p-4 space-y-3">
            <div className="flex items-center justify-between gap-2">
              <div className="flex items-center gap-2.5 min-w-0">
                <div className="w-10 h-10 rounded-xl bg-crimson-800 text-white flex items-center justify-center shrink-0">
                  <User className="w-5 h-5" />
                </div>
                <div className="min-w-0">
                  <p className="text-sm font-semibold text-slate-900 truncate">
                    {license.alumno || 'Estudiante de Nutrición UCV'}
                  </p>
                  <div className="flex items-center gap-1.5 text-xs text-slate-500">
                    <KeyRound className="w-3.5 h-3.5 text-crimson-700" />
                    <span className="font-mono font-medium text-slate-700">{license.codigo}</span>
                  </div>
                </div>
              </div>
              {isOfflineCache ? (
                <span className="inline-flex items-center gap-1 px-2 py-1 rounded-full text-[11px] font-medium bg-amber-100 text-amber-800 shrink-0">
                  <WifiOff className="w-3 h-3" />
                  Caché local
                </span>
              ) : (
                <span className="inline-flex items-center gap-1 px-2 py-1 rounded-full text-[11px] font-medium bg-clinical-100 text-clinical-800 shrink-0">
                  <ShieldCheck className="w-3 h-3" />
                  Activa
                </span>
              )}
            </div>

            <div className="pt-2.5 border-t border-slate-200/80 flex items-center justify-between gap-2 text-xs">
              <span className="inline-flex items-center gap-1.5 text-slate-500">
                <Smartphone className="w-3.5 h-3.5" />
                Dispositivo:
                <code className="font-mono text-slate-700">{deviceId.slice(0, 12)}…</code>
              </span>
              <button
                type="button"
                onClick={handleCopyDevice}
                className="inline-flex items-center gap-1 text-clinical-700 hover:text-clinical-800 font-medium cursor-pointer"
              >
                {copiedDevice ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}
                {copiedDevice ? 'Copiado' : 'Copiar ID'}
              </button>
            </div>
          </div>

          {/* Course Database Sync */}
          <div className="rounded-xl border border-slate-200 p-4 space-y-3">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2 text-sm font-semibold text-slate-800">
                <Database className="w-4 h-4 text-clinical-700" />
                Base de datos del curso
              </div>
              <span className="text-[11px] text-slate-400">
                {formatShortDateTime(courseData.fetchedAt)}
              </span>
            </div>

            <div className="grid grid-cols-3 gap-2 text-center">
              <div className="rounded-lg bg-slate-50 border border-slate-100 py-2 px-1">
                <p className="text-base font-bold text-slate-900 tabular-nums">
                  {courseData.sesiones.length}
                </p>
                <p className="text-[11px] text-slate-500">Sesiones</p>
              </div>
              <div className="rounded-lg bg-slate-50 border border-slate-100 py-2 px-1">
                <p className="text-base font-bold text-clinical-700 tabular-nums">
                  {courseData.farmacos.length}
                </p>
                <p className="text-[11px] text-slate-500">Fármacos</p>
              </div>
              <div className="rounded-lg bg-slate-50 border border-slate-100 py-2 px-1">
                <p className="text-base font-bold text-crimson-800 tabular-nums">
                  {courseData.cuestionario.length}
                </p>
                <p className="text-[11px] text-slate-500">Preguntas</p>
              </div>
            </div>

            {refreshMessage && (
              <p className="text-xs text-clinical-700 bg-clinical-50 border border-clinical-200 rounded-lg px-3 py-2">
                {refreshMessage}
              </p>
            )}

            <button
              type="button"
              onClick={handleRefresh}
              disabled={isRefreshing}
              className="w-full inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl bg-clinical-700 hover:bg-clinical-800 disabled:opacity-60 text-white text-sm font-semibold transition cursor-pointer"
            >
              {isRefreshing ? (
                <>
                  <Loader2 className="w-4 h-4 animate-spin" />
                  Actualizando datos...
                </>
              ) : (
                <>
                  <RefreshCw className="w-4 h-4" />
                  Actualizar datos del curso
                </>
              )}
            </button>
          </div>

          {/* PWA Install Option */}
          {canInstallPwa && (
            <button
              type="button"
              onClick={onInstallPwa}
              className="w-full inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl border border-clinical-300 bg-clinical-50 hover:bg-clinical-100 text-clinical-900 text-sm font-semibold transition cursor-pointer"
            >
              <Download className="w-4 h-4" />
              Instalar aplicación en este dispositivo
            </button>
          )}

          {/* Logout / Change Code */}
          <div className="pt-2 border-t border-slate-100">
            <button
              type="button"
              onClick={onLogout}
              className="w-full inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl border border-crimson-200 text-crimson-800 hover:bg-crimson-50 text-sm font-semibold transition cursor-pointer"
            >
              <LogOut className="w-4 h-4" />
              Cerrar sesión / Cambiar código
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
