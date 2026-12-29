import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  BookOpen,
  GraduationCap,
  Layers,
  Loader2,
  Search,
  Settings,
  Stethoscope,
  WifiOff,
} from 'lucide-react';
import { ActivationScreen } from './components/ActivationScreen';
import { ErrorState } from './components/ErrorState';
import { ExamSimulatorTab } from './components/ExamSimulatorTab';
import { FlashcardsTab } from './components/FlashcardsTab';
import { LoadingScreen } from './components/LoadingScreen';
import { SessionsTab } from './components/SessionsTab';
import { SettingsModal } from './components/SettingsModal';
import { VademecumTab } from './components/VademecumTab';
import { fetchAllCourseData } from './services/courseData';
import { validateAccessCode } from './services/license';
import {
  clearStoredLicense,
  getCachedCourseData,
  getCompletedSessions,
  getOrCreateDeviceId,
  getStoredLicense,
  saveCachedCourseData,
  saveCompletedSessions,
  saveStoredLicense,
} from './services/storage';
import type { CourseData, MainTab, StoredLicense } from './types/course';
import { canonicalSessionKey } from './utils/text';

interface BeforeInstallPromptEvent extends Event {
  prompt: () => Promise<void>;
  userChoice: Promise<{ outcome: 'accepted' | 'dismissed' }>;
}

const NAV_ITEMS: { id: MainTab; label: string; shortLabel: string; icon: React.ReactNode }[] = [
  {
    id: 'sesiones',
    label: 'Sesiones',
    shortLabel: 'Sesiones',
    icon: <BookOpen className="w-5 h-5" />,
  },
  {
    id: 'vademecum',
    label: 'Vademécum',
    shortLabel: 'Vademécum',
    icon: <Search className="w-5 h-5" />,
  },
  {
    id: 'flashcards',
    label: 'Flashcards',
    shortLabel: 'Flashcards',
    icon: <Layers className="w-5 h-5" />,
  },
  {
    id: 'examen',
    label: 'Simulador de Examen',
    shortLabel: 'Examen',
    icon: <GraduationCap className="w-5 h-5" />,
  },
];

export default function App() {
  const [deviceId] = useState<string>(() => getOrCreateDeviceId());
  const [license, setLicense] = useState<StoredLicense | null>(() => getStoredLicense());
  const [revocationMessage, setRevocationMessage] = useState<string | null>(null);

  const [courseData, setCourseData] = useState<CourseData | null>(() => getCachedCourseData());
  const [isLoadingData, setIsLoadingData] = useState<boolean>(false);
  const [isRefreshing, setIsRefreshing] = useState<boolean>(false);
  const [dataError, setDataError] = useState<string | null>(null);
  const [isOfflineCache, setIsOfflineCache] = useState<boolean>(false);

  const [activeTab, setActiveTab] = useState<MainTab>('sesiones');
  const [selectedSessionId, setSelectedSessionId] = useState<string | null>(null);
  const [completedList, setCompletedList] = useState<string[]>(() => getCompletedSessions());
  const [settingsOpen, setSettingsOpen] = useState<boolean>(false);
  const [installPrompt, setInstallPrompt] = useState<BeforeInstallPromptEvent | null>(null);

  const hasValidatedBgRef = useRef<string | null>(null);

  const completedSet = useMemo(() => new Set(completedList), [completedList]);

  // Listen for PWA install prompt
  useEffect(() => {
    const handler = (e: Event) => {
      e.preventDefault();
      setInstallPrompt(e as BeforeInstallPromptEvent);
    };
    window.addEventListener('beforeinstallprompt', handler);
    return () => window.removeEventListener('beforeinstallprompt', handler);
  }, []);

  const handleInstallPwa = async () => {
    if (!installPrompt) return;
    await installPrompt.prompt();
    const choice = await installPrompt.userChoice;
    if (choice.outcome === 'accepted') {
      setInstallPrompt(null);
    }
  };

  // Load CSV data (uses cache for instant UX, refreshes in background or on demand)
  const loadCourseData = useCallback(async (forceRefresh = false) => {
    const cached = getCachedCourseData();
    if (!cached) {
      setIsLoadingData(true);
    } else {
      setCourseData(cached);
      setIsRefreshing(true);
    }
    setDataError(null);

    try {
      const fresh = await fetchAllCourseData(forceRefresh);
      saveCachedCourseData(fresh);
      setCourseData(fresh);
      setIsOfflineCache(false);
    } catch {
      if (cached) {
        setIsOfflineCache(true);
      } else {
        setDataError(
          'No se pudieron descargar los archivos del curso (BD_Farmacologia_UCV). Revisa tu conexión a internet e intenta nuevamente.'
        );
      }
    } finally {
      setIsLoadingData(false);
      setIsRefreshing(false);
    }
  }, []);

  // Trigger course data load whenever license becomes active
  useEffect(() => {
    if (!license) return;
    void loadCourseData(false);
  }, [license?.codigo, loadCourseData]);

  // Background re-validation on reload (if license was already saved in localStorage)
  useEffect(() => {
    if (!license) return;
    if (hasValidatedBgRef.current === license.codigo) return;
    hasValidatedBgRef.current = license.codigo;

    let cancelled = false;

    const revalidate = async () => {
      const res = await validateAccessCode({
        codigo: license.codigo,
        device_id: deviceId,
        alumno: license.alumno,
      });

      if (cancelled) return;

      if (res.ok) {
        const updated: StoredLicense = {
          ...license,
          validatedAt: new Date().toISOString(),
          mensaje: res.mensaje,
        };
        saveStoredLicense(updated);
        setLicense(updated);
        setIsOfflineCache(false);
      } else if (!res.isNetworkError) {
        // Code explicitly expired, blocked, or bound to another device
        clearStoredLicense();
        setLicense(null);
        setSettingsOpen(false);
        setRevocationMessage(res.mensaje);
      } else {
        // Offline / network issue: allow continued access with local cache
        setIsOfflineCache(true);
      }
    };

    void revalidate();

    return () => {
      cancelled = true;
    };
  }, [license, deviceId]);

  const handleActivated = (newLicense: StoredLicense) => {
    saveStoredLicense(newLicense);
    hasValidatedBgRef.current = newLicense.codigo; // Just validated
    setRevocationMessage(null);
    setLicense(newLicense);
  };

  const handleLogout = () => {
    clearStoredLicense();
    hasValidatedBgRef.current = null;
    setLicense(null);
    setSettingsOpen(false);
    setSelectedSessionId(null);
    setRevocationMessage(null);
  };

  const handleToggleSessionComplete = (idSesion: string) => {
    const key = canonicalSessionKey(idSesion);
    setCompletedList((prev) => {
      const next = prev.includes(key) ? prev.filter((item) => item !== key) : [...prev, key];
      saveCompletedSessions(next);
      return next;
    });
  };

  const handleGoToSession = (idSesion: string) => {
    setSelectedSessionId(idSesion);
    setActiveTab('sesiones');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleSelectNav = (tab: MainTab) => {
    setActiveTab(tab);
    if (tab !== 'sesiones') {
      setSelectedSessionId(null);
    }
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  // 1. Activation Gate
  if (!license) {
    return (
      <ActivationScreen
        deviceId={deviceId}
        initialMessage={revocationMessage}
        onActivated={handleActivated}
      />
    );
  }

  // 2. Initial Loading State (when no cached data exists yet)
  if (isLoadingData && !courseData) {
    return <LoadingScreen message="Descargando sesiones, vademécum y banco de preguntas..." />;
  }

  // 3. Error State (when network failed and no cache exists)
  if (dataError && !courseData) {
    return (
      <ErrorState
        message={dataError}
        onRetry={() => void loadCourseData(true)}
        onLogout={handleLogout}
      />
    );
  }

  if (!courseData) {
    return <LoadingScreen />;
  }

  const totalSessions = courseData.sesiones.length;
  const completedCount = courseData.sesiones.filter((s) =>
    completedSet.has(canonicalSessionKey(s.id_sesion))
  ).length;

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900 flex flex-col lg:flex-row">
      {/* ==================== DESKTOP SIDEBAR ==================== */}
      <aside className="hidden lg:flex lg:flex-col lg:w-72 lg:fixed lg:inset-y-0 bg-white border-r border-slate-200/90 z-30">
        {/* Institutional Brand */}
        <div className="p-5 border-b border-slate-100">
          <div className="flex items-center gap-3">
            <div className="w-11 h-11 rounded-2xl bg-gradient-to-br from-crimson-800 to-crimson-950 text-white flex items-center justify-center shadow-sm shrink-0">
              <Stethoscope className="w-6 h-6 text-clinical-300" />
            </div>
            <div className="min-w-0">
              <p className="text-[10px] font-bold uppercase tracking-[0.16em] text-clinical-700">
                Nutrición · UCV
              </p>
              <h1 className="font-display text-sm font-extrabold text-slate-900 leading-tight">
                Farmacología e Interacciones
              </h1>
            </div>
          </div>
        </div>

        {/* Navigation Links */}
        <nav aria-label="Navegación principal" className="flex-1 p-4 space-y-1.5 overflow-y-auto">
          {NAV_ITEMS.map((item) => {
            const isActive = activeTab === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => handleSelectNav(item.id)}
                className={`w-full flex items-center gap-3 px-3.5 py-3 rounded-xl text-sm font-semibold transition cursor-pointer ${
                  isActive
                    ? 'bg-crimson-800 text-white shadow-sm shadow-crimson-900/15'
                    : 'text-slate-600 hover:bg-slate-100 hover:text-slate-900'
                }`}
              >
                <span className={isActive ? 'text-clinical-200' : 'text-slate-400'}>
                  {item.icon}
                </span>
                <span>{item.label}</span>
              </button>
            );
          })}
        </nav>

        {/* Sidebar Progress & Settings Footer */}
        <div className="p-4 border-t border-slate-100 space-y-3 bg-slate-50/70">
          <div className="rounded-xl bg-white border border-slate-200/80 p-3 space-y-2">
            <div className="flex items-center justify-between text-xs">
              <span className="font-semibold text-slate-700">Progreso del curso</span>
              <span className="font-bold text-clinical-700 tabular-nums">
                {completedCount}/{totalSessions}
              </span>
            </div>
            <div className="h-1.5 rounded-full bg-slate-100 overflow-hidden">
              <div
                className="h-full rounded-full bg-clinical-600 transition-all duration-500"
                style={{
                  width: `${totalSessions > 0 ? Math.round((completedCount / totalSessions) * 100) : 0}%`,
                }}
              />
            </div>
          </div>

          <button
            type="button"
            onClick={() => setSettingsOpen(true)}
            className="w-full flex items-center justify-between gap-2 px-3.5 py-2.5 rounded-xl bg-white border border-slate-200 hover:border-slate-300 hover:bg-slate-50 transition cursor-pointer"
          >
            <div className="min-w-0 text-left">
              <p className="text-xs font-bold text-slate-800 truncate">
                {license.alumno || 'Alumno UCV'}
              </p>
              <p className="text-[11px] font-mono text-slate-500 truncate">{license.codigo}</p>
            </div>
            <Settings className="w-4 h-4 text-slate-500 shrink-0" />
          </button>
        </div>
      </aside>

      {/* ==================== MOBILE / TABLET TOP BAR ==================== */}
      <header className="lg:hidden sticky top-0 z-30 bg-white/95 backdrop-blur-md border-b border-slate-200/90 px-4 py-3 flex items-center justify-between gap-3">
        <div className="flex items-center gap-2.5 min-w-0">
          <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-crimson-800 to-crimson-950 text-white flex items-center justify-center shrink-0">
            <Stethoscope className="w-5 h-5 text-clinical-300" />
          </div>
          <div className="min-w-0">
            <p className="text-[10px] font-bold uppercase tracking-wider text-clinical-700 leading-none mb-0.5">
              Nutrición · UCV
            </p>
            <h1 className="font-display text-sm font-extrabold text-slate-900 truncate leading-tight">
              Farmacología e Interacciones
            </h1>
          </div>
        </div>

        <div className="flex items-center gap-1.5 shrink-0">
          {isRefreshing && (
            <span
              title="Sincronizando datos..."
              className="p-2 text-clinical-700"
              aria-label="Sincronizando datos"
            >
              <Loader2 className="w-4 h-4 animate-spin" />
            </span>
          )}
          <button
            type="button"
            onClick={() => setSettingsOpen(true)}
            aria-label="Configuración y perfil"
            className="p-2 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 transition cursor-pointer"
          >
            <Settings className="w-5 h-5" />
          </button>
        </div>
      </header>

      {/* ==================== MAIN CONTENT ==================== */}
      <div className="flex-1 lg:pl-72 flex flex-col min-h-screen">
        {/* Subtle Offline / Sync Status Banner */}
        {isOfflineCache && (
          <div className="bg-amber-50 border-b border-amber-200 px-4 py-2 text-xs text-amber-900 flex items-center justify-center gap-2">
            <WifiOff className="w-3.5 h-3.5 shrink-0" />
            <span>Modo sin conexión: mostrando datos guardados en caché local.</span>
          </div>
        )}

        <main className="flex-1 w-full max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-5 sm:py-7 pb-24 lg:pb-10">
          {activeTab === 'sesiones' && (
            <SessionsTab
              courseData={courseData}
              completedSessionKeys={completedSet}
              selectedSessionId={selectedSessionId}
              onSelectSession={setSelectedSessionId}
              onToggleComplete={handleToggleSessionComplete}
            />
          )}

          {activeTab === 'vademecum' && (
            <VademecumTab
              farmacos={courseData.farmacos}
              onGoToSession={handleGoToSession}
            />
          )}

          {activeTab === 'flashcards' && <FlashcardsTab courseData={courseData} />}

          {activeTab === 'examen' && <ExamSimulatorTab courseData={courseData} />}
        </main>
      </div>

      {/* ==================== MOBILE BOTTOM NAVIGATION ==================== */}
      <nav
        aria-label="Navegación móvil"
        className="lg:hidden fixed bottom-0 inset-x-0 z-30 bg-white/95 backdrop-blur-md border-t border-slate-200 shadow-[0_-4px_20px_rgba(15,23,42,0.06)] pb-safe"
      >
        <div className="grid grid-cols-4 max-w-lg mx-auto px-1 pt-1.5 pb-1">
          {NAV_ITEMS.map((item) => {
            const isActive = activeTab === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => handleSelectNav(item.id)}
                className={`flex flex-col items-center justify-center gap-1 py-1.5 px-1 rounded-xl transition cursor-pointer ${
                  isActive ? 'text-crimson-800' : 'text-slate-500 hover:text-slate-800'
                }`}
              >
                <span
                  className={`p-1.5 rounded-xl transition ${
                    isActive ? 'bg-crimson-50 text-crimson-800' : ''
                  }`}
                >
                  {item.icon}
                </span>
                <span className="text-[11px] font-semibold leading-none">{item.shortLabel}</span>
              </button>
            );
          })}
        </div>
      </nav>

      {/* ==================== SETTINGS / PROFILE MODAL ==================== */}
      <SettingsModal
        isOpen={settingsOpen}
        onClose={() => setSettingsOpen(false)}
        license={license}
        deviceId={deviceId}
        courseData={courseData}
        isRefreshing={isRefreshing}
        isOfflineCache={isOfflineCache}
        canInstallPwa={Boolean(installPrompt)}
        onInstallPwa={() => void handleInstallPwa()}
        onRefreshData={() => loadCourseData(true)}
        onLogout={handleLogout}
      />
    </div>
  );
}
