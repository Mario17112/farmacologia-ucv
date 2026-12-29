import React, { useCallback, useEffect, useMemo, useState } from 'react';
import {
  AlertTriangle,
  BookOpen,
  ChevronLeft,
  ChevronRight,
  Clock,
  Layers,
  Pill,
  RotateCw,
  Shuffle,
  Utensils,
} from 'lucide-react';
import type { CourseData } from '../types/course';
import { canonicalSessionKey, splitTags } from '../utils/text';

interface FlashcardsTabProps {
  courseData: CourseData;
}

type FlashcardMode = 'farmacos' | 'glosario';

interface FlashcardItem {
  id: string;
  mode: FlashcardMode;
  sessionId: string;
  frontTitle: string;
  frontSubtitle: string;
  interaction?: string;
  pauta?: string;
  recomendacion?: string;
  definicion?: string;
  tags: string[];
}

export const FlashcardsTab: React.FC<FlashcardsTabProps> = ({ courseData }) => {
  const [selectedSession, setSelectedSession] = useState<string>('ALL');
  const [mode, setMode] = useState<FlashcardMode>('farmacos');
  const [shuffledOrder, setShuffledOrder] = useState<number[] | null>(null);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [isFlipped, setIsFlipped] = useState(false);

  const baseCards: FlashcardItem[] = useMemo(() => {
    const filterKey = selectedSession === 'ALL' ? null : canonicalSessionKey(selectedSession);

    if (mode === 'farmacos') {
      return courseData.farmacos
        .filter((f) => !filterKey || canonicalSessionKey(f.id_sesion) === filterKey)
        .map((f, idx) => ({
          id: `f-${f.id || idx}`,
          mode: 'farmacos',
          sessionId: f.id_sesion,
          frontTitle: f.nombre,
          frontSubtitle: f.familia || 'Fármaco',
          interaction: f.interaccion_alimento_nutriente,
          pauta: f.pauta_administracion,
          recomendacion: f.recomendacion_nutricional,
          tags: splitTags(f.etiquetas),
        }));
    }

    return courseData.glosario
      .filter((g) => !filterKey || canonicalSessionKey(g.id_sesion) === filterKey)
      .map((g, idx) => ({
        id: `g-${g.termino}-${idx}`,
        mode: 'glosario',
        sessionId: g.id_sesion,
        frontTitle: g.termino,
        frontSubtitle: `Glosario · Sesión ${g.id_sesion}`,
        definicion: g.definicion,
        tags: splitTags(g.etiquetas),
      }));
  }, [courseData.farmacos, courseData.glosario, selectedSession, mode]);

  const deck = useMemo(() => {
    if (!shuffledOrder || shuffledOrder.length !== baseCards.length) {
      return baseCards;
    }
    return shuffledOrder.map((idx) => baseCards[idx]).filter(Boolean);
  }, [baseCards, shuffledOrder]);

  // Reset position & flip when filters change
  useEffect(() => {
    setShuffledOrder(null);
    setCurrentIndex(0);
    setIsFlipped(false);
  }, [selectedSession, mode]);

  const safeIndex = deck.length > 0 ? Math.min(currentIndex, deck.length - 1) : 0;
  const currentCard = deck[safeIndex] ?? null;

  const goPrev = useCallback(() => {
    if (deck.length <= 1) return;
    setIsFlipped(false);
    setCurrentIndex((prev) => (prev - 1 + deck.length) % deck.length);
  }, [deck.length]);

  const goNext = useCallback(() => {
    if (deck.length <= 1) return;
    setIsFlipped(false);
    setCurrentIndex((prev) => (prev + 1) % deck.length);
  }, [deck.length]);

  const handleShuffle = () => {
    if (baseCards.length <= 1) return;
    const indices = baseCards.map((_, i) => i);
    for (let i = indices.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [indices[i], indices[j]] = [indices[j], indices[i]];
    }
    setShuffledOrder(indices);
    setCurrentIndex(0);
    setIsFlipped(false);
  };

  // Keyboard shortcuts for desktop study
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      const target = e.target as HTMLElement | null;
      if (target && ['INPUT', 'SELECT', 'TEXTAREA'].includes(target.tagName)) return;

      if (e.code === 'Space' || e.key === 'Enter') {
        if (target?.tagName === 'BUTTON') return;
        e.preventDefault();
        setIsFlipped((prev) => !prev);
      } else if (e.key === 'ArrowLeft') {
        e.preventDefault();
        goPrev();
      } else if (e.key === 'ArrowRight') {
        e.preventDefault();
        goNext();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [goNext, goPrev]);

  return (
    <div className="space-y-5 max-w-3xl mx-auto">
      {/* Controls Card */}
      <section className="bg-white rounded-2xl border border-slate-200/90 shadow-xs p-5 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <div className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-clinical-700 mb-0.5">
              <Layers className="w-3.5 h-3.5" />
              Estudio Activo
            </div>
            <h2 className="font-display text-xl font-bold text-slate-900">
              Flashcards Interactivas
            </h2>
          </div>
          {deck.length > 0 && (
            <span className="px-3 py-1 rounded-full bg-crimson-50 text-crimson-800 text-xs font-bold tabular-nums">
              Tarjeta {safeIndex + 1} de {deck.length}
            </span>
          )}
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          {/* Type Selector */}
          <div className="flex p-1 rounded-xl bg-slate-100 border border-slate-200/70">
            <button
              type="button"
              onClick={() => setMode('farmacos')}
              className={`flex-1 inline-flex items-center justify-center gap-2 py-2 px-3 rounded-lg text-sm font-semibold transition cursor-pointer ${
                mode === 'farmacos'
                  ? 'bg-white text-crimson-800 shadow-xs'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              <Pill className="w-4 h-4" />
              Fármacos
            </button>
            <button
              type="button"
              onClick={() => setMode('glosario')}
              className={`flex-1 inline-flex items-center justify-center gap-2 py-2 px-3 rounded-lg text-sm font-semibold transition cursor-pointer ${
                mode === 'glosario'
                  ? 'bg-white text-clinical-800 shadow-xs'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              <BookOpen className="w-4 h-4" />
              Glosario
            </button>
          </div>

          {/* Session Selector */}
          <select
            aria-label="Seleccionar sesión para flashcards"
            value={selectedSession}
            onChange={(e) => setSelectedSession(e.target.value)}
            className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 bg-white text-sm text-slate-800 font-medium focus:outline-none focus:ring-2 focus:ring-clinical-600/20 focus:border-clinical-600 transition cursor-pointer"
          >
            <option value="ALL">Todas las sesiones</option>
            {courseData.sesiones.map((s) => (
              <option key={s.id_sesion} value={s.id_sesion}>
                Sesión {s.id_sesion}: {s.titulo}
              </option>
            ))}
          </select>
        </div>
      </section>

      {/* Card Display */}
      {!currentCard ? (
        <div className="bg-white rounded-2xl border border-dashed border-slate-300 p-12 text-center">
          <p className="text-sm text-slate-500">
            No hay tarjetas disponibles de {mode === 'farmacos' ? 'fármacos' : 'glosario'} para esta
            selección.
          </p>
        </div>
      ) : (
        <>
          {/* Progress bar */}
          <div className="h-1.5 rounded-full bg-slate-200 overflow-hidden">
            <div
              className="h-full rounded-full bg-gradient-to-r from-crimson-700 to-clinical-600 transition-all duration-300"
              style={{ width: `${((safeIndex + 1) / deck.length) * 100}%` }}
            />
          </div>

          {/* 3D Flip Container */}
          <div
            className="perspective-1200 w-full"
            onClick={() => setIsFlipped((prev) => !prev)}
            role="button"
            tabIndex={0}
            aria-label="Voltear tarjeta"
            onKeyDown={(e) => {
              if (e.key === 'Enter' || e.code === 'Space') {
                e.preventDefault();
                setIsFlipped((prev) => !prev);
              }
            }}
          >
            <div
              className={`relative w-full min-h-[340px] sm:min-h-[380px] transition-transform duration-500 transform-style-3d cursor-pointer ${
                isFlipped ? 'rotate-y-180' : ''
              }`}
            >
              {/* FRONT */}
              <div className="absolute inset-0 backface-hidden bg-white rounded-3xl border border-slate-200/90 shadow-lg shadow-slate-900/5 p-6 sm:p-10 flex flex-col justify-between">
                <div className="flex items-center justify-between gap-2">
                  <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold bg-clinical-50 text-clinical-800 border border-clinical-200/80">
                    {currentCard.mode === 'farmacos' ? (
                      <Pill className="w-3.5 h-3.5" />
                    ) : (
                      <BookOpen className="w-3.5 h-3.5" />
                    )}
                    {currentCard.frontSubtitle}
                  </span>
                  {currentCard.sessionId && (
                    <span className="text-xs font-semibold text-slate-400">
                      Sesión {currentCard.sessionId}
                    </span>
                  )}
                </div>

                <div className="text-center py-6 space-y-3">
                  <p className="text-xs font-bold uppercase tracking-[0.18em] text-slate-400">
                    {currentCard.mode === 'farmacos' ? 'Fármaco' : 'Término'}
                  </p>
                  <h3 className="font-display text-2xl sm:text-4xl font-extrabold text-slate-900 leading-tight break-words">
                    {currentCard.frontTitle}
                  </h3>
                </div>

                <div className="flex items-center justify-center gap-2 text-xs font-medium text-crimson-700">
                  <RotateCw className="w-3.5 h-3.5" />
                  Toca la tarjeta para ver el reverso
                </div>
              </div>

              {/* BACK */}
              <div className="absolute inset-0 backface-hidden rotate-y-180 bg-gradient-to-br from-white via-white to-slate-50 rounded-3xl border-2 border-clinical-600/30 shadow-lg shadow-slate-900/5 p-5 sm:p-7 flex flex-col justify-between overflow-y-auto">
                <div className="flex items-center justify-between gap-2 pb-3 border-b border-slate-100 shrink-0">
                  <span className="font-display text-sm sm:text-base font-bold text-crimson-900 truncate">
                    {currentCard.frontTitle}
                  </span>
                  <span className="text-[11px] font-bold uppercase tracking-wider px-2.5 py-0.5 rounded-full bg-clinical-100 text-clinical-800 shrink-0">
                    Reverso
                  </span>
                </div>

                <div className="py-4 space-y-3 flex-1 overflow-y-auto">
                  {currentCard.mode === 'farmacos' ? (
                    <>
                      {currentCard.interaction && (
                        <div className="rounded-xl bg-crimson-50 border border-crimson-200 p-3.5">
                          <div className="flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-wide text-crimson-800 mb-1">
                            <AlertTriangle className="w-3.5 h-3.5" />
                            Interacción fármaco-nutriente
                          </div>
                          <p className="text-sm text-crimson-950 leading-relaxed whitespace-pre-line">
                            {currentCard.interaction}
                          </p>
                        </div>
                      )}

                      {currentCard.pauta && (
                        <div className="rounded-xl bg-sky-50/80 border border-sky-200/80 p-3.5">
                          <div className="flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-wide text-sky-900 mb-1">
                            <Clock className="w-3.5 h-3.5" />
                            Pauta de administración
                          </div>
                          <p className="text-sm text-slate-800 leading-relaxed whitespace-pre-line">
                            {currentCard.pauta}
                          </p>
                        </div>
                      )}

                      {currentCard.recomendacion && (
                        <div className="rounded-xl bg-clinical-50 border border-clinical-200 p-3.5">
                          <div className="flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-wide text-clinical-900 mb-1">
                            <Utensils className="w-3.5 h-3.5" />
                            Recomendación nutricional
                          </div>
                          <p className="text-sm text-slate-800 leading-relaxed whitespace-pre-line">
                            {currentCard.recomendacion}
                          </p>
                        </div>
                      )}
                    </>
                  ) : (
                    <div className="rounded-xl bg-clinical-50/70 border border-clinical-200/80 p-4 sm:p-5">
                      <p className="text-[11px] font-bold uppercase tracking-wide text-clinical-800 mb-2">
                        Definición
                      </p>
                      <p className="text-sm sm:text-base text-slate-800 leading-relaxed whitespace-pre-line">
                        {currentCard.definicion}
                      </p>
                    </div>
                  )}
                </div>

                <div className="pt-2 border-t border-slate-100 text-center text-[11px] text-slate-400 shrink-0">
                  Toca para volver al frente
                </div>
              </div>
            </div>
          </div>

          {/* Action Buttons */}
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
            <button
              type="button"
              onClick={goPrev}
              disabled={deck.length <= 1}
              className="inline-flex items-center justify-center gap-1.5 px-4 py-3 rounded-xl bg-white border border-slate-200 hover:bg-slate-50 disabled:opacity-45 text-slate-800 text-sm font-semibold shadow-2xs transition cursor-pointer"
            >
              <ChevronLeft className="w-4 h-4" />
              Anterior
            </button>

            <button
              type="button"
              onClick={() => setIsFlipped((prev) => !prev)}
              className="inline-flex items-center justify-center gap-1.5 px-4 py-3 rounded-xl bg-crimson-800 hover:bg-crimson-900 text-white text-sm font-semibold shadow-sm transition cursor-pointer"
            >
              <RotateCw className="w-4 h-4" />
              Voltear
            </button>

            <button
              type="button"
              onClick={goNext}
              disabled={deck.length <= 1}
              className="inline-flex items-center justify-center gap-1.5 px-4 py-3 rounded-xl bg-white border border-slate-200 hover:bg-slate-50 disabled:opacity-45 text-slate-800 text-sm font-semibold shadow-2xs transition cursor-pointer"
            >
              Siguiente
              <ChevronRight className="w-4 h-4" />
            </button>

            <button
              type="button"
              onClick={handleShuffle}
              disabled={deck.length <= 1}
              className="inline-flex items-center justify-center gap-1.5 px-4 py-3 rounded-xl bg-clinical-700 hover:bg-clinical-800 disabled:opacity-45 text-white text-sm font-semibold shadow-sm transition cursor-pointer"
            >
              <Shuffle className="w-4 h-4" />
              Mezclar
            </button>
          </div>

          <p className="hidden sm:block text-center text-xs text-slate-400">
            Atajos de teclado: <kbd className="px-1.5 py-0.5 rounded bg-slate-200/80 text-slate-600">←</kbd>{' '}
            <kbd className="px-1.5 py-0.5 rounded bg-slate-200/80 text-slate-600">→</kbd> navegar ·{' '}
            <kbd className="px-1.5 py-0.5 rounded bg-slate-200/80 text-slate-600">Espacio</kbd> voltear
          </p>
        </>
      )}
    </div>
  );
};
