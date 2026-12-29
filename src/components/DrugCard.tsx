import React, { useState } from 'react';
import {
  Activity,
  AlertTriangle,
  ChevronDown,
  Clock,
  Crosshair,
  Pill,
  Tag,
  Utensils,
} from 'lucide-react';
import type { Farmaco } from '../types/course';
import { splitTags } from '../utils/text';

interface DrugCardProps {
  farmaco: Farmaco;
  defaultExpanded?: boolean;
  showSessionBadge?: boolean;
  onGoToSession?: (idSesion: string) => void;
}

export const DrugCard: React.FC<DrugCardProps> = ({
  farmaco,
  defaultExpanded = false,
  showSessionBadge = false,
  onGoToSession,
}) => {
  const [expanded, setExpanded] = useState(defaultExpanded);
  const tags = splitTags(farmaco.etiquetas);

  return (
    <article className="bg-white rounded-2xl border border-slate-200/90 shadow-xs hover:border-slate-300 transition overflow-hidden">
      <button
        type="button"
        onClick={() => setExpanded((prev) => !prev)}
        aria-expanded={expanded}
        className="w-full text-left p-4 sm:p-5 flex items-start justify-between gap-3 cursor-pointer"
      >
        <div className="min-w-0 flex-1 space-y-2">
          <div className="flex flex-wrap items-center gap-2">
            <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-xs font-semibold bg-clinical-50 text-clinical-800 border border-clinical-200/80">
              <Pill className="w-3 h-3" />
              {farmaco.familia || 'Fármaco'}
            </span>
            {showSessionBadge && farmaco.id_sesion && (
              <span className="inline-flex items-center px-2 py-0.5 rounded-full text-[11px] font-medium bg-slate-100 text-slate-600">
                Sesión {farmaco.id_sesion}
              </span>
            )}
          </div>

          <h3 className="font-display text-base sm:text-lg font-bold text-slate-900 leading-snug">
            {farmaco.nombre}
          </h3>

          {!expanded && farmaco.interaccion_alimento_nutriente && (
            <p className="text-xs sm:text-sm text-crimson-900/90 bg-crimson-50/70 border border-crimson-100 rounded-lg px-3 py-1.5 line-clamp-2 flex items-start gap-2">
              <AlertTriangle className="w-3.5 h-3.5 text-crimson-700 shrink-0 mt-0.5" />
              <span>{farmaco.interaccion_alimento_nutriente}</span>
            </p>
          )}
        </div>

        <span
          className={`w-8 h-8 rounded-xl bg-slate-100 text-slate-600 flex items-center justify-center shrink-0 transition-transform duration-200 ${
            expanded ? 'rotate-180 bg-crimson-50 text-crimson-800' : ''
          }`}
        >
          <ChevronDown className="w-4 h-4" />
        </span>
      </button>

      {expanded && (
        <div className="px-4 sm:px-5 pb-5 pt-1 space-y-3.5 border-t border-slate-100">
          {/* Mechanism & Effect */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-3">
            {farmaco.diana_molecular && (
              <div className="rounded-xl bg-slate-50 border border-slate-200/70 p-3.5">
                <div className="flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wide text-slate-500 mb-1">
                  <Crosshair className="w-3.5 h-3.5 text-slate-600" />
                  Diana molecular
                </div>
                <p className="text-sm text-slate-800 leading-relaxed whitespace-pre-line">
                  {farmaco.diana_molecular}
                </p>
              </div>
            )}

            {farmaco.efecto_principal && (
              <div className="rounded-xl bg-slate-50 border border-slate-200/70 p-3.5">
                <div className="flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wide text-slate-500 mb-1">
                  <Activity className="w-3.5 h-3.5 text-clinical-700" />
                  Efecto principal
                </div>
                <p className="text-sm text-slate-800 leading-relaxed whitespace-pre-line">
                  {farmaco.efecto_principal}
                </p>
              </div>
            )}
          </div>

          {/* Highlighted Drug-Food Interaction Alert */}
          {farmaco.interaccion_alimento_nutriente && (
            <div className="rounded-xl bg-crimson-50/90 border border-crimson-200 p-4">
              <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wide text-crimson-800 mb-1.5">
                <AlertTriangle className="w-4 h-4 text-crimson-700 shrink-0" />
                Alerta de Interacción Alimento-Nutriente
              </div>
              <p className="text-sm text-crimson-950 leading-relaxed whitespace-pre-line">
                {farmaco.interaccion_alimento_nutriente}
              </p>
            </div>
          )}

          {/* Administration Schedule & Nutritional Recommendation */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            {farmaco.pauta_administracion && (
              <div className="rounded-xl bg-sky-50/70 border border-sky-200/80 p-3.5">
                <div className="flex items-center gap-1.5 text-xs font-bold uppercase tracking-wide text-sky-900 mb-1">
                  <Clock className="w-3.5 h-3.5 text-sky-700" />
                  Pauta de administración
                </div>
                <p className="text-sm text-slate-800 leading-relaxed whitespace-pre-line">
                  {farmaco.pauta_administracion}
                </p>
              </div>
            )}

            {farmaco.recomendacion_nutricional && (
              <div className="rounded-xl bg-clinical-50/80 border border-clinical-200/90 p-3.5">
                <div className="flex items-center gap-1.5 text-xs font-bold uppercase tracking-wide text-clinical-900 mb-1">
                  <Utensils className="w-3.5 h-3.5 text-clinical-700" />
                  Recomendación nutricional
                </div>
                <p className="text-sm text-slate-800 leading-relaxed whitespace-pre-line">
                  {farmaco.recomendacion_nutricional}
                </p>
              </div>
            )}
          </div>

          {/* Tags & Optional Jump to Session */}
          {(tags.length > 0 || (onGoToSession && farmaco.id_sesion)) && (
            <div className="pt-2 flex flex-wrap items-center justify-between gap-2 border-t border-slate-100">
              <div className="flex flex-wrap items-center gap-1.5">
                {tags.map((tag) => (
                  <span
                    key={tag}
                    className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md text-[11px] font-medium bg-slate-100 text-slate-600"
                  >
                    <Tag className="w-2.5 h-2.5 text-slate-400" />
                    {tag}
                  </span>
                ))}
              </div>
              {onGoToSession && farmaco.id_sesion && (
                <button
                  type="button"
                  onClick={() => onGoToSession(farmaco.id_sesion)}
                  className="text-xs font-semibold text-crimson-800 hover:text-crimson-900 hover:underline cursor-pointer"
                >
                  Ir a Sesión {farmaco.id_sesion} →
                </button>
              )}
            </div>
          )}
        </div>
      )}
    </article>
  );
};
