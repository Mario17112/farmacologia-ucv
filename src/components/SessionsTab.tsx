import React, { useMemo } from 'react';
import {
  Award,
  BookOpen,
  CheckCircle2,
  ChevronRight,
  Circle,
  FileText,
  HelpCircle,
  Layers,
  Pill,
} from 'lucide-react';
import type { CourseData, Sesion } from '../types/course';
import { canonicalSessionKey } from '../utils/text';
import { SessionDetail } from './SessionDetail';

interface SessionsTabProps {
  courseData: CourseData;
  completedSessionKeys: Set<string>;
  selectedSessionId: string | null;
  onSelectSession: (idSesion: string | null) => void;
  onToggleComplete: (idSesion: string) => void;
}

export const SessionsTab: React.FC<SessionsTabProps> = ({
  courseData,
  completedSessionKeys,
  selectedSessionId,
  onSelectSession,
  onToggleComplete,
}) => {
  // Build O(1) lookup maps for counts & detail rendering
  const sessionIndex = useMemo(() => {
    const farmacosMap = new Map<string, typeof courseData.farmacos>();
    const glosarioMap = new Map<string, typeof courseData.glosario>();
    const casosMap = new Map<string, typeof courseData.casos_clinicos>();
    const quizMap = new Map<string, typeof courseData.cuestionario>();

    for (const f of courseData.farmacos) {
      const k = canonicalSessionKey(f.id_sesion);
      const list = farmacosMap.get(k) ?? [];
      list.push(f);
      farmacosMap.set(k, list);
    }
    for (const g of courseData.glosario) {
      const k = canonicalSessionKey(g.id_sesion);
      const list = glosarioMap.get(k) ?? [];
      list.push(g);
      glosarioMap.set(k, list);
    }
    for (const c of courseData.casos_clinicos) {
      const k = canonicalSessionKey(c.id_sesion);
      const list = casosMap.get(k) ?? [];
      list.push(c);
      casosMap.set(k, list);
    }
    for (const q of courseData.cuestionario) {
      const k = canonicalSessionKey(q.id_sesion);
      const list = quizMap.get(k) ?? [];
      list.push(q);
      quizMap.set(k, list);
    }

    return { farmacosMap, glosarioMap, casosMap, quizMap };
  }, [courseData]);

  // Group sessions into their modules while preserving order
  const groupedModules = useMemo(() => {
    const groups: { modulo: string; sesiones: Sesion[] }[] = [];
    const byName = new Map<string, Sesion[]>();

    for (const s of courseData.sesiones) {
      const modName = s.modulo || 'Módulo General';
      let arr = byName.get(modName);
      if (!arr) {
        arr = [];
        byName.set(modName, arr);
        groups.push({ modulo: modName, sesiones: arr });
      }
      arr.push(s);
    }
    return groups;
  }, [courseData.sesiones]);

  const activeSesion = useMemo(() => {
    if (!selectedSessionId) return null;
    const targetKey = canonicalSessionKey(selectedSessionId);
    return (
      courseData.sesiones.find((s) => canonicalSessionKey(s.id_sesion) === targetKey) ?? null
    );
  }, [courseData.sesiones, selectedSessionId]);

  if (activeSesion) {
    const key = canonicalSessionKey(activeSesion.id_sesion);
    return (
      <SessionDetail
        sesion={activeSesion}
        farmacos={sessionIndex.farmacosMap.get(key) ?? []}
        glosario={sessionIndex.glosarioMap.get(key) ?? []}
        casos={sessionIndex.casosMap.get(key) ?? []}
        preguntas={sessionIndex.quizMap.get(key) ?? []}
        isCompleted={completedSessionKeys.has(key)}
        onToggleComplete={() => onToggleComplete(activeSesion.id_sesion)}
        onBack={() => onSelectSession(null)}
      />
    );
  }

  const totalSessions = courseData.sesiones.length;
  const completedCount = courseData.sesiones.filter((s) =>
    completedSessionKeys.has(canonicalSessionKey(s.id_sesion))
  ).length;
  const progressPct = totalSessions > 0 ? Math.round((completedCount / totalSessions) * 100) : 0;

  return (
    <div className="space-y-6">
      {/* Progress Overview Banner */}
      <section className="bg-gradient-to-br from-crimson-800 via-crimson-900 to-slate-900 rounded-2xl p-5 sm:p-6 text-white shadow-md shadow-crimson-950/15">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="space-y-1">
            <div className="inline-flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-clinical-200">
              <Award className="w-3.5 h-3.5" />
              Avance académico
            </div>
            <h2 className="font-display text-xl sm:text-2xl font-bold">
              Sesiones del Curso
            </h2>
            <p className="text-sm text-white/80">
              Explora los {groupedModules.length} módulos clínicos con fármacos, glosario, casos y mini-quiz.
            </p>
          </div>

          <div className="bg-white/10 backdrop-blur-sm border border-white/15 rounded-xl px-4 py-3 min-w-[180px]">
            <div className="flex items-baseline justify-between gap-2 mb-1.5">
              <span className="text-xs font-medium text-white/80">Completadas</span>
              <span className="text-lg font-bold tabular-nums">
                {completedCount} / {totalSessions}
              </span>
            </div>
            <div className="h-2 rounded-full bg-white/15 overflow-hidden">
              <div
                className="h-full rounded-full bg-gradient-to-r from-clinical-400 to-clinical-300 transition-all duration-500"
                style={{ width: `${progressPct}%` }}
              />
            </div>
            <p className="text-[11px] text-clinical-200 mt-1.5 text-right font-medium tabular-nums">
              {progressPct}% completado
            </p>
          </div>
        </div>
      </section>

      {/* Modules & Sessions */}
      {groupedModules.length === 0 ? (
        <div className="bg-white rounded-2xl border border-dashed border-slate-300 p-10 text-center">
          <p className="text-sm text-slate-500">
            No se encontraron sesiones activas en la base de datos.
          </p>
        </div>
      ) : (
        <div className="space-y-7">
          {groupedModules.map((group, modIdx) => {
            const modCompleted = group.sesiones.filter((s) =>
              completedSessionKeys.has(canonicalSessionKey(s.id_sesion))
            ).length;

            return (
              <section key={group.modulo} className="space-y-3.5">
                <div className="flex flex-wrap items-center justify-between gap-2 px-1">
                  <div className="flex items-center gap-2.5">
                    <span className="w-8 h-8 rounded-xl bg-crimson-50 text-crimson-800 border border-crimson-200/70 flex items-center justify-center shrink-0">
                      <Layers className="w-4 h-4" />
                    </span>
                    <div>
                      <p className="text-[11px] font-bold uppercase tracking-wider text-clinical-700">
                        Unidad / Módulo {modIdx + 1}
                      </p>
                      <h3 className="font-display text-base sm:text-lg font-bold text-slate-900">
                        {group.modulo}
                      </h3>
                    </div>
                  </div>
                  <span className="text-xs font-semibold px-2.5 py-1 rounded-full bg-slate-100 text-slate-600 tabular-nums">
                    {modCompleted}/{group.sesiones.length} completadas
                  </span>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-3.5">
                  {group.sesiones.map((sesion) => {
                    const key = canonicalSessionKey(sesion.id_sesion);
                    const done = completedSessionKeys.has(key);
                    const fCount = sessionIndex.farmacosMap.get(key)?.length ?? 0;
                    const gCount = sessionIndex.glosarioMap.get(key)?.length ?? 0;
                    const cCount = sessionIndex.casosMap.get(key)?.length ?? 0;
                    const qCount = sessionIndex.quizMap.get(key)?.length ?? 0;

                    return (
                      <article
                        key={sesion.id_sesion}
                        className={`group bg-white rounded-2xl border transition flex flex-col justify-between overflow-hidden ${
                          done
                            ? 'border-clinical-300/90 shadow-2xs ring-1 ring-clinical-500/10'
                            : 'border-slate-200/90 hover:border-crimson-300 shadow-2xs hover:shadow-md'
                        }`}
                      >
                        <div className="p-4 sm:p-5 space-y-3 flex-1">
                          <div className="flex items-start justify-between gap-2">
                            <span
                              className={`inline-flex items-center px-2.5 py-1 rounded-lg text-xs font-bold tabular-nums ${
                                done
                                  ? 'bg-clinical-100 text-clinical-900'
                                  : 'bg-crimson-50 text-crimson-800'
                              }`}
                            >
                              Sesión {sesion.id_sesion}
                            </span>

                            <button
                              type="button"
                              onClick={(e) => {
                                e.stopPropagation();
                                onToggleComplete(sesion.id_sesion);
                              }}
                              title={done ? 'Desmarcar como completada' : 'Marcar como completada'}
                              aria-label={
                                done
                                  ? `Desmarcar sesión ${sesion.id_sesion} como completada`
                                  : `Marcar sesión ${sesion.id_sesion} como completada`
                              }
                              className={`p-1.5 rounded-lg transition cursor-pointer ${
                                done
                                  ? 'text-clinical-700 bg-clinical-50 hover:bg-clinical-100'
                                  : 'text-slate-300 hover:text-clinical-600 hover:bg-slate-100'
                              }`}
                            >
                              {done ? (
                                <CheckCircle2 className="w-5 h-5" />
                              ) : (
                                <Circle className="w-5 h-5" />
                              )}
                            </button>
                          </div>

                          <button
                            type="button"
                            onClick={() => onSelectSession(sesion.id_sesion)}
                            className="w-full text-left space-y-2 cursor-pointer"
                          >
                            <h4 className="font-display text-base font-bold text-slate-900 group-hover:text-crimson-800 transition leading-snug">
                              {sesion.titulo}
                            </h4>
                            {sesion.enfoque_practica && (
                              <p className="text-xs text-slate-500 line-clamp-2 leading-relaxed">
                                {sesion.enfoque_practica}
                              </p>
                            )}
                          </button>
                        </div>

                        <button
                          type="button"
                          onClick={() => onSelectSession(sesion.id_sesion)}
                          className="w-full px-4 sm:px-5 py-3 bg-slate-50/80 group-hover:bg-crimson-50/50 border-t border-slate-100 flex items-center justify-between gap-2 transition cursor-pointer"
                        >
                          <div className="flex flex-wrap items-center gap-2.5 text-[11px] font-medium text-slate-500 tabular-nums">
                            <span className="inline-flex items-center gap-1" title="Fármacos">
                              <Pill className="w-3.5 h-3.5 text-clinical-700" />
                              {fCount}
                            </span>
                            <span className="inline-flex items-center gap-1" title="Glosario">
                              <BookOpen className="w-3.5 h-3.5 text-slate-500" />
                              {gCount}
                            </span>
                            <span className="inline-flex items-center gap-1" title="Casos clínicos">
                              <FileText className="w-3.5 h-3.5 text-crimson-700" />
                              {cCount}
                            </span>
                            <span className="inline-flex items-center gap-1" title="Preguntas">
                              <HelpCircle className="w-3.5 h-3.5 text-amber-600" />
                              {qCount}
                            </span>
                          </div>
                          <span className="inline-flex items-center gap-1 text-xs font-semibold text-crimson-800">
                            Abrir
                            <ChevronRight className="w-4 h-4 group-hover:translate-x-0.5 transition-transform" />
                          </span>
                        </button>
                      </article>
                    );
                  })}
                </div>
              </section>
            );
          })}
        </div>
      )}
    </div>
  );
};
