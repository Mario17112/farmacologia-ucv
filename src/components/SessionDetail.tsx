import React, { useMemo, useState } from 'react';
import {
  ArrowLeft,
  BookOpen,
  CheckCircle2,
  ChevronDown,
  ChevronUp,
  Circle,
  ClipboardCheck,
  FileText,
  HelpCircle,
  Lightbulb,
  Pill,
  RotateCcw,
  Search,
  Sparkles,
  Tag,
  Target,
  XCircle,
} from 'lucide-react';
import type {
  CasoClinico,
  Farmaco,
  GlosarioItem,
  OptionLetter,
  Pregunta,
  Sesion,
} from '../types/course';
import {
  getQuestionOptions,
  normalizeCorrectOption,
  normalizeSearchText,
  splitTags,
} from '../utils/text';
import { DrugCard } from './DrugCard';

interface SessionDetailProps {
  sesion: Sesion;
  farmacos: Farmaco[];
  glosario: GlosarioItem[];
  casos: CasoClinico[];
  preguntas: Pregunta[];
  isCompleted: boolean;
  onToggleComplete: () => void;
  onBack: () => void;
}

type InnerTab = 'farmacos' | 'glosario' | 'casos' | 'quiz';

export const SessionDetail: React.FC<SessionDetailProps> = ({
  sesion,
  farmacos,
  glosario,
  casos,
  preguntas,
  isCompleted,
  onToggleComplete,
  onBack,
}) => {
  const [activeTab, setActiveTab] = useState<InnerTab>('farmacos');
  const [glossaryQuery, setGlossaryQuery] = useState('');
  const [revealedCases, setRevealedCases] = useState<Record<string, boolean>>({});
  const [quizAnswers, setQuizAnswers] = useState<Record<string, OptionLetter>>({});

  const filteredGlossary = useMemo(() => {
    const q = normalizeSearchText(glossaryQuery);
    if (!q) return glosario;
    return glosario.filter(
      (item) =>
        normalizeSearchText(item.termino).includes(q) ||
        normalizeSearchText(item.definicion).includes(q) ||
        normalizeSearchText(item.etiquetas).includes(q)
    );
  }, [glosario, glossaryQuery]);

  const toggleCaseReveal = (idCaso: string) => {
    setRevealedCases((prev) => ({ ...prev, [idCaso]: !prev[idCaso] }));
  };

  const handleSelectQuizOption = (idPregunta: string, letter: OptionLetter) => {
    if (quizAnswers[idPregunta]) return; // Lock after immediate feedback
    setQuizAnswers((prev) => ({ ...prev, [idPregunta]: letter }));
  };

  const answeredCount = Object.keys(quizAnswers).length;
  const correctQuizCount = preguntas.reduce((acc, q) => {
    const chosen = quizAnswers[q.id_pregunta];
    if (!chosen) return acc;
    return chosen === normalizeCorrectOption(q.correcta) ? acc + 1 : acc;
  }, 0);

  const tabs: { id: InnerTab; label: string; count: number; icon: React.ReactNode }[] = [
    { id: 'farmacos', label: 'Fármacos', count: farmacos.length, icon: <Pill className="w-4 h-4" /> },
    { id: 'glosario', label: 'Glosario', count: glosario.length, icon: <BookOpen className="w-4 h-4" /> },
    { id: 'casos', label: 'Casos Clínicos', count: casos.length, icon: <FileText className="w-4 h-4" /> },
    { id: 'quiz', label: 'Mini-Quiz', count: preguntas.length, icon: <HelpCircle className="w-4 h-4" /> },
  ];

  return (
    <div className="space-y-5">
      {/* Top Action Bar */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <button
          type="button"
          onClick={onBack}
          className="inline-flex items-center gap-2 px-3.5 py-2 rounded-xl bg-white border border-slate-200 hover:bg-slate-50 text-slate-700 text-sm font-medium shadow-2xs transition cursor-pointer"
        >
          <ArrowLeft className="w-4 h-4" />
          Volver a sesiones
        </button>

        <button
          type="button"
          onClick={onToggleComplete}
          className={`inline-flex items-center gap-2 px-4 py-2 rounded-xl text-sm font-semibold transition cursor-pointer ${
            isCompleted
              ? 'bg-clinical-700 hover:bg-clinical-800 text-white shadow-sm'
              : 'bg-white border border-slate-300 hover:border-clinical-600 text-slate-700 hover:text-clinical-800'
          }`}
        >
          {isCompleted ? (
            <>
              <CheckCircle2 className="w-4 h-4" />
              Sesión completada
            </>
          ) : (
            <>
              <Circle className="w-4 h-4" />
              Marcar como completada
            </>
          )}
        </button>
      </div>

      {/* Session Header & Pedagogical Summary Card */}
      <section className="bg-white rounded-2xl border border-slate-200/90 shadow-xs overflow-hidden">
        <div className="bg-gradient-to-r from-crimson-800 via-crimson-900 to-slate-900 px-5 sm:px-6 py-5 text-white">
          <div className="flex flex-wrap items-center gap-2 mb-2">
            <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-bold bg-white/15 text-white backdrop-blur-xs">
              Sesión {sesion.id_sesion}
            </span>
            <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-clinical-500/25 text-clinical-100 border border-clinical-400/30">
              {sesion.modulo}
            </span>
          </div>
          <h1 className="font-display text-xl sm:text-2xl font-bold leading-snug">
            {sesion.titulo}
          </h1>
        </div>

        <div className="p-5 sm:p-6 grid grid-cols-1 md:grid-cols-3 gap-4 bg-slate-50/60">
          {sesion.resultado_aprendizaje && (
            <div className="bg-white rounded-xl border border-slate-200/80 p-4">
              <div className="flex items-center gap-1.5 text-xs font-bold uppercase tracking-wide text-crimson-800 mb-1.5">
                <Target className="w-3.5 h-3.5" />
                Resultado de aprendizaje
              </div>
              <p className="text-sm text-slate-700 leading-relaxed whitespace-pre-line">
                {sesion.resultado_aprendizaje}
              </p>
            </div>
          )}

          {sesion.evidencia_aprendizaje && (
            <div className="bg-white rounded-xl border border-slate-200/80 p-4">
              <div className="flex items-center gap-1.5 text-xs font-bold uppercase tracking-wide text-clinical-700 mb-1.5">
                <ClipboardCheck className="w-3.5 h-3.5" />
                Evidencia de aprendizaje
              </div>
              <p className="text-sm text-slate-700 leading-relaxed whitespace-pre-line">
                {sesion.evidencia_aprendizaje}
              </p>
            </div>
          )}

          {sesion.enfoque_practica && (
            <div className="bg-white rounded-xl border border-slate-200/80 p-4">
              <div className="flex items-center gap-1.5 text-xs font-bold uppercase tracking-wide text-slate-600 mb-1.5">
                <Sparkles className="w-3.5 h-3.5 text-amber-600" />
                Enfoque práctico
              </div>
              <p className="text-sm text-slate-700 leading-relaxed whitespace-pre-line">
                {sesion.enfoque_practica}
              </p>
            </div>
          )}
        </div>
      </section>

      {/* 4 Internal Tabs */}
      <div
        role="tablist"
        aria-label="Contenidos de la sesión"
        className="flex gap-1.5 overflow-x-auto pb-1 -mx-1 px-1"
      >
        {tabs.map((tab) => {
          const isActive = activeTab === tab.id;
          return (
            <button
              key={tab.id}
              type="button"
              role="tab"
              aria-selected={isActive}
              onClick={() => setActiveTab(tab.id)}
              className={`inline-flex items-center gap-2 px-3.5 py-2.5 rounded-xl text-sm font-semibold whitespace-nowrap transition shrink-0 cursor-pointer ${
                isActive
                  ? 'bg-crimson-800 text-white shadow-sm'
                  : 'bg-white border border-slate-200 text-slate-600 hover:text-slate-900 hover:bg-slate-50'
              }`}
            >
              {tab.icon}
              <span>{tab.label}</span>
              <span
                className={`px-1.5 py-0.5 rounded-md text-[11px] font-bold tabular-nums ${
                  isActive ? 'bg-white/20 text-white' : 'bg-slate-100 text-slate-500'
                }`}
              >
                {tab.count}
              </span>
            </button>
          );
        })}
      </div>

      {/* Tab Panel: Fármacos */}
      {activeTab === 'farmacos' && (
        <div className="space-y-3.5">
          {farmacos.length === 0 ? (
            <EmptySection message="Esta sesión no registra fármacos activos en este momento." />
          ) : (
            farmacos.map((f, idx) => (
              <DrugCard key={f.id || `${f.nombre}-${idx}`} farmaco={f} defaultExpanded={idx === 0} />
            ))
          )}
        </div>
      )}

      {/* Tab Panel: Glosario */}
      {activeTab === 'glosario' && (
        <div className="space-y-4">
          {glosario.length > 0 && (
            <div className="relative">
              <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
              <input
                type="search"
                value={glossaryQuery}
                onChange={(e) => setGlossaryQuery(e.target.value)}
                placeholder="Buscar término o definición en esta sesión..."
                className="w-full pl-10 pr-4 py-2.5 rounded-xl bg-white border border-slate-200 text-sm text-slate-900 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-clinical-600/20 focus:border-clinical-600 transition"
              />
            </div>
          )}

          {filteredGlossary.length === 0 ? (
            <EmptySection
              message={
                glossaryQuery
                  ? `No se encontraron términos que coincidan con "${glossaryQuery}".`
                  : 'Esta sesión no tiene términos de glosario activos.'
              }
            />
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-3.5">
              {filteredGlossary.map((item, idx) => {
                const tags = splitTags(item.etiquetas);
                return (
                  <article
                    key={`${item.termino}-${idx}`}
                    className="bg-white rounded-2xl border border-slate-200/90 p-4 sm:p-5 shadow-2xs flex flex-col justify-between gap-3"
                  >
                    <div>
                      <h3 className="font-display text-base font-bold text-crimson-900 mb-1.5">
                        {item.termino}
                      </h3>
                      <p className="text-sm text-slate-700 leading-relaxed whitespace-pre-line">
                        {item.definicion}
                      </p>
                    </div>
                    {tags.length > 0 && (
                      <div className="flex flex-wrap gap-1.5 pt-2 border-t border-slate-100">
                        {tags.map((t) => (
                          <span
                            key={t}
                            className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md text-[11px] font-medium bg-clinical-50 text-clinical-800"
                          >
                            <Tag className="w-2.5 h-2.5" />
                            {t}
                          </span>
                        ))}
                      </div>
                    )}
                  </article>
                );
              })}
            </div>
          )}
        </div>
      )}

      {/* Tab Panel: Casos Clínicos */}
      {activeTab === 'casos' && (
        <div className="space-y-4">
          {casos.length === 0 ? (
            <EmptySection message="Esta sesión no registra casos clínicos activos." />
          ) : (
            casos.map((caso, index) => {
              const isRevealed = Boolean(revealedCases[caso.id_caso]);
              return (
                <article
                  key={caso.id_caso}
                  className="bg-white rounded-2xl border border-slate-200/90 shadow-xs overflow-hidden"
                >
                  <div className="p-5 sm:p-6 space-y-4">
                    <div className="flex items-start justify-between gap-3">
                      <div>
                        <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-semibold bg-crimson-50 text-crimson-800 mb-2">
                          Caso Clínico #{index + 1}
                        </span>
                        <h3 className="font-display text-lg font-bold text-slate-900">
                          {caso.titulo}
                        </h3>
                      </div>
                    </div>

                    <div className="rounded-xl bg-slate-50 border border-slate-200/70 p-4">
                      <p className="text-sm text-slate-800 leading-relaxed whitespace-pre-line">
                        {caso.enunciado}
                      </p>
                    </div>

                    {caso.pregunta && (
                      <div className="rounded-xl bg-clinical-50/70 border border-clinical-200/80 p-4">
                        <p className="text-xs font-bold uppercase tracking-wide text-clinical-800 mb-1">
                          Pregunta clínica
                        </p>
                        <p className="text-sm font-medium text-slate-900 leading-relaxed whitespace-pre-line">
                          {caso.pregunta}
                        </p>
                      </div>
                    )}

                    <button
                      type="button"
                      onClick={() => toggleCaseReveal(caso.id_caso)}
                      aria-expanded={isRevealed}
                      className={`inline-flex items-center gap-2 px-4 py-2.5 rounded-xl text-sm font-semibold transition cursor-pointer ${
                        isRevealed
                          ? 'bg-slate-100 hover:bg-slate-200 text-slate-800'
                          : 'bg-clinical-700 hover:bg-clinical-800 text-white shadow-xs'
                      }`}
                    >
                      <Lightbulb className="w-4 h-4" />
                      {isRevealed ? 'Ocultar análisis y respuesta' : 'Ver análisis y respuesta'}
                      {isRevealed ? (
                        <ChevronUp className="w-4 h-4" />
                      ) : (
                        <ChevronDown className="w-4 h-4" />
                      )}
                    </button>

                    {isRevealed && (
                      <div className="rounded-xl bg-emerald-50/80 border border-emerald-200 p-4 sm:p-5 space-y-1.5">
                        <p className="text-xs font-bold uppercase tracking-wide text-emerald-900">
                          Análisis y respuesta explicada
                        </p>
                        <p className="text-sm text-slate-800 leading-relaxed whitespace-pre-line">
                          {caso.respuesta_explicada}
                        </p>
                      </div>
                    )}
                  </div>
                </article>
              );
            })
          )}
        </div>
      )}

      {/* Tab Panel: Mini-Quiz */}
      {activeTab === 'quiz' && (
        <div className="space-y-4">
          {preguntas.length === 0 ? (
            <EmptySection message="Esta sesión aún no cuenta con preguntas de Mini-Quiz activas." />
          ) : (
            <>
              {/* Score Banner */}
              <div className="bg-white rounded-2xl border border-slate-200/90 px-5 py-4 flex flex-wrap items-center justify-between gap-3">
                <div>
                  <p className="text-sm font-semibold text-slate-900">
                    Progreso del Mini-Quiz: {answeredCount} de {preguntas.length} respondidas
                  </p>
                  <p className="text-xs text-slate-500">
                    Aciertos actuales:{' '}
                    <span className="font-bold text-clinical-700">{correctQuizCount}</span>
                    {answeredCount > 0 && (
                      <> · Nota parcial: {((correctQuizCount / preguntas.length) * 20).toFixed(1)} / 20</>
                    )}
                  </p>
                </div>
                {answeredCount > 0 && (
                  <button
                    type="button"
                    onClick={() => setQuizAnswers({})}
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-slate-200 hover:bg-slate-50 text-xs font-semibold text-slate-700 transition cursor-pointer"
                  >
                    <RotateCcw className="w-3.5 h-3.5" />
                    Reiniciar quiz
                  </button>
                )}
              </div>

              {preguntas.map((q, idx) => {
                const chosen = quizAnswers[q.id_pregunta];
                const correctLetter = normalizeCorrectOption(q.correcta);
                const options = getQuestionOptions(q);
                const isAnswered = Boolean(chosen);

                return (
                  <article
                    key={q.id_pregunta}
                    className="bg-white rounded-2xl border border-slate-200/90 p-5 sm:p-6 shadow-2xs space-y-4"
                  >
                    <div className="flex items-start gap-3">
                      <span className="w-7 h-7 rounded-lg bg-crimson-50 text-crimson-800 font-bold text-xs flex items-center justify-center shrink-0 mt-0.5 tabular-nums">
                        {idx + 1}
                      </span>
                      <h3 className="text-sm sm:text-base font-semibold text-slate-900 leading-snug">
                        {q.pregunta}
                      </h3>
                    </div>

                    <div className="space-y-2.5">
                      {options.map((opt) => {
                        const isSelected = chosen === opt.letter;
                        const isCorrectOption = opt.letter === correctLetter;

                        let styleClass =
                          'border-slate-200 bg-white hover:border-clinical-500 hover:bg-clinical-50/40 text-slate-800';
                        if (isAnswered) {
                          if (isCorrectOption) {
                            styleClass =
                              'border-emerald-500 bg-emerald-50/90 text-emerald-950 font-medium';
                          } else if (isSelected && !isCorrectOption) {
                            styleClass = 'border-crimson-400 bg-crimson-50 text-crimson-950';
                          } else {
                            styleClass = 'border-slate-100 bg-slate-50/50 text-slate-400';
                          }
                        }

                        return (
                          <button
                            key={opt.letter}
                            type="button"
                            disabled={isAnswered}
                            onClick={() => handleSelectQuizOption(q.id_pregunta, opt.letter)}
                            className={`w-full text-left px-4 py-3 rounded-xl border text-sm transition flex items-start justify-between gap-3 ${styleClass} ${
                              isAnswered ? 'cursor-default' : 'cursor-pointer'
                            }`}
                          >
                            <div className="flex items-start gap-3">
                              <span
                                className={`w-6 h-6 rounded-md text-xs font-bold flex items-center justify-center shrink-0 mt-0.5 ${
                                  isAnswered && isCorrectOption
                                    ? 'bg-emerald-600 text-white'
                                    : isAnswered && isSelected && !isCorrectOption
                                      ? 'bg-crimson-700 text-white'
                                      : 'bg-slate-100 text-slate-600'
                                }`}
                              >
                                {opt.letter}
                              </span>
                              <span className="leading-relaxed">{opt.text}</span>
                            </div>

                            {isAnswered && isCorrectOption && (
                              <CheckCircle2 className="w-5 h-5 text-emerald-600 shrink-0 mt-0.5" />
                            )}
                            {isAnswered && isSelected && !isCorrectOption && (
                              <XCircle className="w-5 h-5 text-crimson-600 shrink-0 mt-0.5" />
                            )}
                          </button>
                        );
                      })}
                    </div>

                    {isAnswered && (
                      <div
                        className={`rounded-xl p-4 text-sm border ${
                          chosen === correctLetter
                            ? 'bg-emerald-50/80 border-emerald-200 text-emerald-950'
                            : 'bg-amber-50/90 border-amber-200 text-amber-950'
                        }`}
                      >
                        <p className="font-bold text-xs uppercase tracking-wide mb-1">
                          {chosen === correctLetter
                            ? '¡Respuesta correcta!'
                            : `Respuesta correcta: Opción ${correctLetter}`}
                        </p>
                        {q.justificacion && (
                          <p className="leading-relaxed whitespace-pre-line">{q.justificacion}</p>
                        )}
                      </div>
                    )}
                  </article>
                );
              })}
            </>
          )}
        </div>
      )}
    </div>
  );
};

const EmptySection: React.FC<{ message: string }> = ({ message }) => (
  <div className="bg-white rounded-2xl border border-dashed border-slate-300 p-8 text-center">
    <p className="text-sm text-slate-500">{message}</p>
  </div>
);
