import React, { useMemo, useState } from 'react';
import {
  Award,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  ClipboardCheck,
  GraduationCap,
  History,
  Play,
  RotateCcw,
  Trash2,
  XCircle,
} from 'lucide-react';
import { clearExamHistory, getExamHistory, saveExamAttempt } from '../services/storage';
import type { CourseData, ExamAttempt, OptionLetter, Pregunta } from '../types/course';
import {
  canonicalSessionKey,
  formatShortDateTime,
  getQuestionOptions,
  normalizeCorrectOption,
} from '../utils/text';

interface ExamSimulatorTabProps {
  courseData: CourseData;
}

type ScopeType = 'global' | 'modulo' | 'sesion';
type CountOption = '5' | '10' | '20' | 'ALL';
type ExamPhase = 'setup' | 'running' | 'results';

function shuffleArray<T>(items: T[]): T[] {
  const arr = [...items];
  for (let i = arr.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [arr[i], arr[j]] = [arr[j], arr[i]];
  }
  return arr;
}

export const ExamSimulatorTab: React.FC<ExamSimulatorTabProps> = ({ courseData }) => {
  const [phase, setPhase] = useState<ExamPhase>('setup');
  const [scopeType, setScopeType] = useState<ScopeType>('global');
  const [selectedModule, setSelectedModule] = useState<string>('');
  const [selectedSession, setSelectedSession] = useState<string>('');
  const [countOption, setCountOption] = useState<CountOption>('10');

  const [examQuestions, setExamQuestions] = useState<Pregunta[]>([]);
  const [currentIdx, setCurrentIdx] = useState(0);
  const [answers, setAnswers] = useState<Record<string, OptionLetter>>({});
  const [activeScopeLabel, setActiveScopeLabel] = useState('');
  const [reviewFilter, setReviewFilter] = useState<'all' | 'incorrect' | 'correct'>('all');
  const [history, setHistory] = useState<ExamAttempt[]>(() => getExamHistory());

  const modules = useMemo(() => {
    const seen = new Set<string>();
    const list: string[] = [];
    for (const s of courseData.sesiones) {
      const m = s.modulo || 'Módulo General';
      if (!seen.has(m)) {
        seen.add(m);
        list.push(m);
      }
    }
    return list;
  }, [courseData.sesiones]);

  const effectiveModule = selectedModule || modules[0] || '';
  const effectiveSession = selectedSession || courseData.sesiones[0]?.id_sesion || '';

  const availableQuestions = useMemo(() => {
    if (scopeType === 'global') {
      return courseData.cuestionario;
    }
    if (scopeType === 'modulo') {
      const modSessionKeys = new Set(
        courseData.sesiones
          .filter((s) => (s.modulo || 'Módulo General') === effectiveModule)
          .map((s) => canonicalSessionKey(s.id_sesion))
      );
      return courseData.cuestionario.filter((q) =>
        modSessionKeys.has(canonicalSessionKey(q.id_sesion))
      );
    }
    const targetKey = canonicalSessionKey(effectiveSession);
    return courseData.cuestionario.filter((q) => canonicalSessionKey(q.id_sesion) === targetKey);
  }, [courseData, scopeType, effectiveModule, effectiveSession]);

  const resolvedQuestionCount =
    countOption === 'ALL'
      ? availableQuestions.length
      : Math.min(parseInt(countOption, 10), availableQuestions.length);

  const startExam = () => {
    if (availableQuestions.length === 0) return;
    const pool = shuffleArray(availableQuestions).slice(0, resolvedQuestionCount);

    let label = 'Simulacro Global (Todas las sesiones)';
    if (scopeType === 'modulo') {
      label = `Módulo: ${effectiveModule}`;
    } else if (scopeType === 'sesion') {
      const ses = courseData.sesiones.find(
        (s) => canonicalSessionKey(s.id_sesion) === canonicalSessionKey(effectiveSession)
      );
      label = ses ? `Sesión ${ses.id_sesion}: ${ses.titulo}` : `Sesión ${effectiveSession}`;
    }

    setExamQuestions(pool);
    setAnswers({});
    setCurrentIdx(0);
    setActiveScopeLabel(label);
    setReviewFilter('all');
    setPhase('running');
  };

  const finishExam = () => {
    const total = examQuestions.length;
    const correctCount = examQuestions.reduce((acc, q) => {
      const chosen = answers[q.id_pregunta];
      if (!chosen) return acc;
      return chosen === normalizeCorrectOption(q.correcta) ? acc + 1 : acc;
    }, 0);

    const percentage = total > 0 ? Math.round((correctCount / total) * 100) : 0;
    const score20 = total > 0 ? Number(((correctCount / total) * 20).toFixed(1)) : 0;

    const attempt: ExamAttempt = {
      id: `exam-${Date.now()}`,
      date: new Date().toISOString(),
      scopeLabel: activeScopeLabel,
      totalQuestions: total,
      correctCount,
      score20,
      percentage,
    };

    const updatedHistory = saveExamAttempt(attempt);
    setHistory(updatedHistory);
    setPhase('results');
  };

  const handleClearHistory = () => {
    clearExamHistory();
    setHistory([]);
  };

  // ==================== PHASE 1: SETUP ====================
  if (phase === 'setup') {
    return (
      <div className="space-y-6 max-w-4xl mx-auto">
        <section className="bg-white rounded-2xl border border-slate-200/90 shadow-xs overflow-hidden">
          <div className="bg-gradient-to-r from-crimson-800 via-crimson-900 to-slate-900 px-6 py-5 text-white">
            <div className="inline-flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-clinical-200 mb-1">
              <GraduationCap className="w-4 h-4" />
              Evaluación Formativa UCV
            </div>
            <h2 className="font-display text-xl sm:text-2xl font-bold">
              Simulador de Examen
            </h2>
            <p className="text-sm text-white/80 mt-0.5">
              Configura tu simulacro con calificación vigesimal (0–20) y justificación clínica detallada.
            </p>
          </div>

          <div className="p-5 sm:p-6 space-y-6">
            {/* Step 1: Scope */}
            <div className="space-y-3">
              <label className="block text-sm font-bold text-slate-800">
                1. Selecciona el alcance del examen
              </label>
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
                {[
                  {
                    id: 'global' as ScopeType,
                    title: 'Simulacro Global',
                    desc: 'Todas las sesiones',
                  },
                  {
                    id: 'modulo' as ScopeType,
                    title: 'Por Módulo',
                    desc: 'Unidad académica',
                  },
                  {
                    id: 'sesion' as ScopeType,
                    title: 'Por Sesión',
                    desc: 'Tema específico',
                  },
                ].map((item) => {
                  const active = scopeType === item.id;
                  return (
                    <button
                      key={item.id}
                      type="button"
                      onClick={() => setScopeType(item.id)}
                      className={`text-left p-3.5 rounded-xl border transition cursor-pointer ${
                        active
                          ? 'border-crimson-700 bg-crimson-50/70 ring-1 ring-crimson-700/20'
                          : 'border-slate-200 hover:border-slate-300 bg-white'
                      }`}
                    >
                      <p
                        className={`text-sm font-bold ${
                          active ? 'text-crimson-900' : 'text-slate-800'
                        }`}
                      >
                        {item.title}
                      </p>
                      <p className="text-xs text-slate-500">{item.desc}</p>
                    </button>
                  );
                })}
              </div>

              {scopeType === 'modulo' && (
                <select
                  aria-label="Seleccionar módulo"
                  value={effectiveModule}
                  onChange={(e) => setSelectedModule(e.target.value)}
                  className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 bg-white text-sm text-slate-800 font-medium focus:outline-none focus:ring-2 focus:ring-clinical-600/20 focus:border-clinical-600 cursor-pointer"
                >
                  {modules.map((mod) => (
                    <option key={mod} value={mod}>
                      {mod}
                    </option>
                  ))}
                </select>
              )}

              {scopeType === 'sesion' && (
                <select
                  aria-label="Seleccionar sesión"
                  value={effectiveSession}
                  onChange={(e) => setSelectedSession(e.target.value)}
                  className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 bg-white text-sm text-slate-800 font-medium focus:outline-none focus:ring-2 focus:ring-clinical-600/20 focus:border-clinical-600 cursor-pointer"
                >
                  {courseData.sesiones.map((s) => (
                    <option key={s.id_sesion} value={s.id_sesion}>
                      Sesión {s.id_sesion}: {s.titulo}
                    </option>
                  ))}
                </select>
              )}
            </div>

            {/* Step 2: Question Count */}
            <div className="space-y-3">
              <div className="flex items-center justify-between gap-2">
                <label className="block text-sm font-bold text-slate-800">
                  2. Cantidad de preguntas
                </label>
                <span className="text-xs font-medium text-slate-500 tabular-nums">
                  {availableQuestions.length} disponibles en este alcance
                </span>
              </div>

              <div className="grid grid-cols-4 gap-2.5">
                {(['5', '10', '20', 'ALL'] as CountOption[]).map((opt) => {
                  const active = countOption === opt;
                  return (
                    <button
                      key={opt}
                      type="button"
                      onClick={() => setCountOption(opt)}
                      className={`py-2.5 px-3 rounded-xl border text-sm font-bold transition cursor-pointer ${
                        active
                          ? 'bg-clinical-700 border-clinical-700 text-white shadow-xs'
                          : 'bg-white border-slate-200 text-slate-700 hover:border-clinical-500'
                      }`}
                    >
                      {opt === 'ALL' ? 'Todas' : opt}
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Start CTA */}
            <div className="pt-2 flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-t border-slate-100">
              <p className="text-xs text-slate-500">
                {availableQuestions.length > 0 ? (
                  <>
                    Se generarán{' '}
                    <strong className="text-slate-800">{resolvedQuestionCount} preguntas</strong>{' '}
                    aleatorias.
                  </>
                ) : (
                  <span className="text-crimson-700 font-medium">
                    No hay preguntas activas para este alcance.
                  </span>
                )}
              </p>

              <button
                type="button"
                disabled={availableQuestions.length === 0}
                onClick={startExam}
                className="inline-flex items-center justify-center gap-2 px-6 py-3 rounded-xl bg-crimson-800 hover:bg-crimson-900 disabled:opacity-50 disabled:cursor-not-allowed text-white text-sm font-semibold shadow-sm transition cursor-pointer"
              >
                <Play className="w-4 h-4 fill-current" />
                Iniciar simulacro
              </button>
            </div>
          </div>
        </section>

        {/* Attempt History */}
        <section className="bg-white rounded-2xl border border-slate-200/90 shadow-xs p-5 sm:p-6 space-y-4">
          <div className="flex items-center justify-between gap-2">
            <div className="flex items-center gap-2">
              <History className="w-4 h-4 text-clinical-700" />
              <h3 className="font-display text-base font-bold text-slate-900">
                Historial de intentos
              </h3>
            </div>
            {history.length > 0 && (
              <button
                type="button"
                onClick={handleClearHistory}
                className="inline-flex items-center gap-1 text-xs font-medium text-slate-500 hover:text-crimson-700 transition cursor-pointer"
              >
                <Trash2 className="w-3.5 h-3.5" />
                Limpiar historial
              </button>
            )}
          </div>

          {history.length === 0 ? (
            <p className="text-sm text-slate-500 py-4 text-center bg-slate-50 rounded-xl border border-dashed border-slate-200">
              Aún no has completado simulacros. Tus resultados se guardarán automáticamente aquí.
            </p>
          ) : (
            <div className="divide-y divide-slate-100">
              {history.map((att) => {
                const passed = att.score20 >= 11;
                return (
                  <div
                    key={att.id}
                    className="py-3 flex flex-wrap items-center justify-between gap-3"
                  >
                    <div className="min-w-0 flex-1">
                      <p className="text-sm font-semibold text-slate-900 truncate">
                        {att.scopeLabel}
                      </p>
                      <p className="text-xs text-slate-500">
                        {formatShortDateTime(att.date)} · {att.correctCount}/{att.totalQuestions}{' '}
                        aciertos
                      </p>
                    </div>
                    <div className="flex items-center gap-2 shrink-0">
                      <span
                        className={`px-2.5 py-1 rounded-lg text-xs font-bold tabular-nums ${
                          passed
                            ? 'bg-emerald-50 text-emerald-800 border border-emerald-200'
                            : 'bg-crimson-50 text-crimson-800 border border-crimson-200'
                        }`}
                      >
                        {att.score20.toFixed(1)} / 20
                      </span>
                      <span className="text-xs font-semibold text-slate-500 w-10 text-right tabular-nums">
                        {att.percentage}%
                      </span>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </section>
      </div>
    );
  }

  // ==================== PHASE 2: RUNNING ====================
  if (phase === 'running') {
    const q = examQuestions[currentIdx];
    const options = getQuestionOptions(q);
    const selected = answers[q.id_pregunta];
    const answeredTotal = Object.keys(answers).length;

    return (
      <div className="space-y-5 max-w-3xl mx-auto">
        {/* Progress Header */}
        <section className="bg-white rounded-2xl border border-slate-200/90 shadow-xs p-4 sm:p-5 space-y-3">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="min-w-0">
              <p className="text-xs font-bold uppercase tracking-wider text-clinical-700 truncate">
                {activeScopeLabel}
              </p>
              <p className="text-sm font-semibold text-slate-900 tabular-nums">
                Pregunta {currentIdx + 1} de {examQuestions.length}
              </p>
            </div>

            <div className="flex items-center gap-2">
              <span className="text-xs font-medium text-slate-500 tabular-nums">
                {answeredTotal}/{examQuestions.length} respondidas
              </span>
              <button
                type="button"
                onClick={finishExam}
                className="px-3.5 py-1.5 rounded-lg bg-crimson-800 hover:bg-crimson-900 text-white text-xs font-semibold transition cursor-pointer"
              >
                Finalizar
              </button>
            </div>
          </div>

          <div className="h-2 rounded-full bg-slate-100 overflow-hidden">
            <div
              className="h-full rounded-full bg-gradient-to-r from-crimson-700 to-clinical-600 transition-all duration-300"
              style={{ width: `${(answeredTotal / examQuestions.length) * 100}%` }}
            />
          </div>

          {/* Question Navigator Pills */}
          <div className="flex flex-wrap gap-1.5 pt-1">
            {examQuestions.map((item, idx) => {
              const isCurrent = idx === currentIdx;
              const isAnswered = Boolean(answers[item.id_pregunta]);
              return (
                <button
                  key={item.id_pregunta}
                  type="button"
                  onClick={() => setCurrentIdx(idx)}
                  className={`w-7 h-7 rounded-lg text-xs font-bold tabular-nums transition cursor-pointer ${
                    isCurrent
                      ? 'bg-crimson-800 text-white ring-2 ring-crimson-300'
                      : isAnswered
                        ? 'bg-clinical-100 text-clinical-900 border border-clinical-300'
                        : 'bg-slate-100 text-slate-500 hover:bg-slate-200'
                  }`}
                >
                  {idx + 1}
                </button>
              );
            })}
          </div>
        </section>

        {/* Active Question Card */}
        <article className="bg-white rounded-2xl border border-slate-200/90 shadow-xs p-5 sm:p-7 space-y-5">
          <div className="space-y-2">
            {q.id_sesion && (
              <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-[11px] font-semibold bg-slate-100 text-slate-600">
                Sesión {q.id_sesion}
              </span>
            )}
            <h3 className="font-display text-base sm:text-lg font-bold text-slate-900 leading-snug">
              {q.pregunta}
            </h3>
          </div>

          <div className="space-y-2.5">
            {options.map((opt) => {
              const isSelected = selected === opt.letter;
              return (
                <button
                  key={opt.letter}
                  type="button"
                  onClick={() =>
                    setAnswers((prev) => ({ ...prev, [q.id_pregunta]: opt.letter }))
                  }
                  className={`w-full text-left px-4 py-3.5 rounded-xl border text-sm transition flex items-start gap-3 cursor-pointer ${
                    isSelected
                      ? 'border-crimson-700 bg-crimson-50/80 text-crimson-950 font-medium ring-1 ring-crimson-700/20'
                      : 'border-slate-200 bg-white hover:border-clinical-500 hover:bg-clinical-50/30 text-slate-800'
                  }`}
                >
                  <span
                    className={`w-6 h-6 rounded-md text-xs font-bold flex items-center justify-center shrink-0 mt-0.5 ${
                      isSelected
                        ? 'bg-crimson-800 text-white'
                        : 'bg-slate-100 text-slate-600'
                    }`}
                  >
                    {opt.letter}
                  </span>
                  <span className="leading-relaxed">{opt.text}</span>
                </button>
              );
            })}
          </div>

          <div className="pt-3 border-t border-slate-100 flex items-center justify-between gap-3">
            <button
              type="button"
              disabled={currentIdx === 0}
              onClick={() => setCurrentIdx((i) => Math.max(0, i - 1))}
              className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl border border-slate-200 hover:bg-slate-50 disabled:opacity-40 text-sm font-semibold text-slate-700 transition cursor-pointer"
            >
              <ChevronLeft className="w-4 h-4" />
              Anterior
            </button>

            {currentIdx < examQuestions.length - 1 ? (
              <button
                type="button"
                onClick={() => setCurrentIdx((i) => Math.min(examQuestions.length - 1, i + 1))}
                className="inline-flex items-center gap-1.5 px-5 py-2.5 rounded-xl bg-clinical-700 hover:bg-clinical-800 text-white text-sm font-semibold transition cursor-pointer"
              >
                Siguiente
                <ChevronRight className="w-4 h-4" />
              </button>
            ) : (
              <button
                type="button"
                onClick={finishExam}
                className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-crimson-800 hover:bg-crimson-900 text-white text-sm font-semibold shadow-sm transition cursor-pointer"
              >
                <ClipboardCheck className="w-4 h-4" />
                Finalizar y ver puntaje
              </button>
            )}
          </div>
        </article>
      </div>
    );
  }

  // ==================== PHASE 3: RESULTS ====================
  const total = examQuestions.length;
  const correctCount = examQuestions.reduce((acc, q) => {
    const chosen = answers[q.id_pregunta];
    return chosen && chosen === normalizeCorrectOption(q.correcta) ? acc + 1 : acc;
  }, 0);
  const unansweredCount = examQuestions.filter((q) => !answers[q.id_pregunta]).length;
  const wrongCount = total - correctCount - unansweredCount;
  const percentage = total > 0 ? Math.round((correctCount / total) * 100) : 0;
  const score20 = total > 0 ? (correctCount / total) * 20 : 0;
  const isApproved = score20 >= 11;

  const reviewedQuestions = examQuestions.filter((q) => {
    const isCorrect = answers[q.id_pregunta] === normalizeCorrectOption(q.correcta);
    if (reviewFilter === 'correct') return isCorrect;
    if (reviewFilter === 'incorrect') return !isCorrect;
    return true;
  });

  return (
    <div className="space-y-6 max-w-4xl mx-auto">
      {/* Score Summary Card */}
      <section className="bg-white rounded-2xl border border-slate-200/90 shadow-sm overflow-hidden">
        <div
          className={`px-6 py-6 text-white ${
            isApproved
              ? 'bg-gradient-to-r from-clinical-800 via-clinical-700 to-emerald-700'
              : 'bg-gradient-to-r from-crimson-900 via-crimson-800 to-rose-800'
          }`}
        >
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div className="space-y-1">
              <div className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-white/85">
                <Award className="w-4 h-4" />
                Resultado del Simulacro
              </div>
              <h2 className="font-display text-xl sm:text-2xl font-bold">{activeScopeLabel}</h2>
              <p className="text-sm text-white/85">
                {score20 >= 16
                  ? 'Excelente dominio farmacológico y clínico-nutricional.'
                  : isApproved
                    ? 'Buen desempeño. Revisa las justificaciones para reforzar detalles clave.'
                    : 'Sigue practicando. Revisa las justificaciones de cada pregunta para mejorar.'}
              </p>
            </div>

            <div className="bg-white/15 backdrop-blur-sm border border-white/20 rounded-2xl px-6 py-4 text-center shrink-0">
              <p className="text-3xl sm:text-4xl font-extrabold tabular-nums">
                {score20.toFixed(1)}
                <span className="text-lg font-semibold text-white/80"> / 20</span>
              </p>
              <p className="text-sm font-bold text-white/90 tabular-nums">{percentage}% de acierto</p>
            </div>
          </div>
        </div>

        <div className="p-5 sm:p-6 space-y-5">
          <div className="grid grid-cols-3 gap-3 text-center">
            <div className="rounded-xl bg-emerald-50 border border-emerald-200/80 p-3">
              <p className="text-2xl font-extrabold text-emerald-700 tabular-nums">{correctCount}</p>
              <p className="text-xs font-semibold text-emerald-900">Aciertos</p>
            </div>
            <div className="rounded-xl bg-crimson-50 border border-crimson-200/80 p-3">
              <p className="text-2xl font-extrabold text-crimson-700 tabular-nums">{wrongCount}</p>
              <p className="text-xs font-semibold text-crimson-900">Errores</p>
            </div>
            <div className="rounded-xl bg-slate-50 border border-slate-200 p-3">
              <p className="text-2xl font-extrabold text-slate-600 tabular-nums">
                {unansweredCount}
              </p>
              <p className="text-xs font-semibold text-slate-600">Sin responder</p>
            </div>
          </div>

          <div className="flex flex-wrap items-center justify-between gap-3 pt-2 border-t border-slate-100">
            <div className="flex items-center gap-1.5">
              {(
                [
                  { id: 'all', label: `Todas (${total})` },
                  { id: 'incorrect', label: `Por revisar (${total - correctCount})` },
                  { id: 'correct', label: `Aciertos (${correctCount})` },
                ] as const
              ).map((f) => (
                <button
                  key={f.id}
                  type="button"
                  onClick={() => setReviewFilter(f.id)}
                  className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition cursor-pointer ${
                    reviewFilter === f.id
                      ? 'bg-slate-900 text-white'
                      : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
                  }`}
                >
                  {f.label}
                </button>
              ))}
            </div>

            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={startExam}
                className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-clinical-700 hover:bg-clinical-800 text-white text-xs font-semibold transition cursor-pointer"
              >
                <RotateCcw className="w-3.5 h-3.5" />
                Repetir simulacro
              </button>
              <button
                type="button"
                onClick={() => setPhase('setup')}
                className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl border border-slate-200 hover:bg-slate-50 text-slate-700 text-xs font-semibold transition cursor-pointer"
              >
                Nueva configuración
              </button>
            </div>
          </div>
        </div>
      </section>

      {/* Detailed Review with Justification */}
      <div className="space-y-3.5">
        {reviewedQuestions.map((q) => {
          const originalIdx = examQuestions.indexOf(q);
          const chosen = answers[q.id_pregunta];
          const correctLetter = normalizeCorrectOption(q.correcta);
          const isCorrect = chosen === correctLetter;
          const options = getQuestionOptions(q);

          return (
            <article
              key={q.id_pregunta}
              className="bg-white rounded-2xl border border-slate-200/90 p-5 shadow-2xs space-y-3.5"
            >
              <div className="flex items-start justify-between gap-3">
                <div className="flex items-start gap-2.5">
                  <span
                    className={`w-7 h-7 rounded-lg text-xs font-bold flex items-center justify-center shrink-0 mt-0.5 tabular-nums ${
                      isCorrect
                        ? 'bg-emerald-100 text-emerald-800'
                        : 'bg-crimson-100 text-crimson-800'
                    }`}
                  >
                    {originalIdx + 1}
                  </span>
                  <h4 className="text-sm sm:text-base font-semibold text-slate-900 leading-snug">
                    {q.pregunta}
                  </h4>
                </div>
                {isCorrect ? (
                  <CheckCircle2 className="w-5 h-5 text-emerald-600 shrink-0" />
                ) : (
                  <XCircle className="w-5 h-5 text-crimson-600 shrink-0" />
                )}
              </div>

              <div className="space-y-1.5 pl-0 sm:pl-9">
                {options.map((opt) => {
                  const isOptCorrect = opt.letter === correctLetter;
                  const isOptChosen = opt.letter === chosen;
                  let cls = 'bg-slate-50/70 border-slate-100 text-slate-600';
                  if (isOptCorrect) {
                    cls = 'bg-emerald-50 border-emerald-300 text-emerald-950 font-medium';
                  } else if (isOptChosen && !isOptCorrect) {
                    cls = 'bg-crimson-50 border-crimson-300 text-crimson-950';
                  }

                  return (
                    <div
                      key={opt.letter}
                      className={`px-3.5 py-2 rounded-xl border text-xs sm:text-sm flex items-start gap-2 ${cls}`}
                    >
                      <span className="font-bold">{opt.letter}.</span>
                      <span className="flex-1">{opt.text}</span>
                      {isOptCorrect && (
                        <span className="text-[11px] font-bold text-emerald-700 shrink-0">
                          Correcta
                        </span>
                      )}
                      {isOptChosen && !isOptCorrect && (
                        <span className="text-[11px] font-bold text-crimson-700 shrink-0">
                          Tu respuesta
                        </span>
                      )}
                    </div>
                  );
                })}

                {!chosen && (
                  <p className="text-xs font-medium text-amber-700 pt-1">
                    No seleccionaste ninguna opción.
                  </p>
                )}

                {q.justificacion && (
                  <div className="mt-3 rounded-xl bg-clinical-50/70 border border-clinical-200/80 p-3.5 text-xs sm:text-sm text-slate-800">
                    <span className="font-bold text-clinical-900">Justificación: </span>
                    <span className="leading-relaxed whitespace-pre-line">{q.justificacion}</span>
                  </div>
                )}
              </div>
            </article>
          );
        })}
      </div>
    </div>
  );
};
