import React, { useMemo, useState } from 'react';
import { Filter, Pill, Search, Sparkles, X } from 'lucide-react';
import { VADEMECUM_QUICK_CHIPS } from '../config/endpoints';
import type { Farmaco } from '../types/course';
import { normalizeSearchText } from '../utils/text';
import { DrugCard } from './DrugCard';

interface VademecumTabProps {
  farmacos: Farmaco[];
  onGoToSession: (idSesion: string) => void;
}

export const VademecumTab: React.FC<VademecumTabProps> = ({ farmacos, onGoToSession }) => {
  const [query, setQuery] = useState('');
  const [selectedChipId, setSelectedChipId] = useState<string | null>(null);
  const [selectedFamily, setSelectedFamily] = useState<string>('ALL');

  const families = useMemo(() => {
    const set = new Set<string>();
    for (const f of farmacos) {
      if (f.familia) set.add(f.familia);
    }
    return Array.from(set).sort((a, b) => a.localeCompare(b, 'es'));
  }, [farmacos]);

  const activeChip = useMemo(
    () => VADEMECUM_QUICK_CHIPS.find((c) => c.id === selectedChipId) ?? null,
    [selectedChipId]
  );

  // Pre-compute normalized search haystack once per farmacos update
  const indexedFarmacos = useMemo(() => {
    return farmacos.map((f) => ({
      farmaco: f,
      haystack: normalizeSearchText(
        [
          f.nombre,
          f.familia,
          f.interaccion_alimento_nutriente,
          f.recomendacion_nutricional,
          f.etiquetas,
        ].join(' ')
      ),
    }));
  }, [farmacos]);

  const filteredFarmacos = useMemo(() => {
    const normalizedQuery = normalizeSearchText(query);

    return indexedFarmacos
      .filter(({ farmaco, haystack }) => {
        if (selectedFamily !== 'ALL' && farmaco.familia !== selectedFamily) {
          return false;
        }
        if (activeChip) {
          const chipMatch = activeChip.keywords.some((kw) => haystack.includes(kw));
          if (!chipMatch) return false;
        }
        if (normalizedQuery) {
          const tokens = normalizedQuery.split(/\s+/).filter(Boolean);
          const allTokensMatch = tokens.every((tok) => haystack.includes(tok));
          if (!allTokensMatch) return false;
        }
        return true;
      })
      .map((item) => item.farmaco);
  }, [indexedFarmacos, query, activeChip, selectedFamily]);

  const hasActiveFilters = Boolean(query.trim() || selectedChipId || selectedFamily !== 'ALL');

  const clearFilters = () => {
    setQuery('');
    setSelectedChipId(null);
    setSelectedFamily('ALL');
  };

  return (
    <div className="space-y-5">
      {/* Search Header Card */}
      <section className="bg-white rounded-2xl border border-slate-200/90 shadow-xs p-5 sm:p-6 space-y-4">
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div>
            <div className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-clinical-700 mb-1">
              <Pill className="w-3.5 h-3.5" />
              Buscador Clínico-Nutricional
            </div>
            <h2 className="font-display text-xl sm:text-2xl font-bold text-slate-900">
              Vademécum de Interacciones
            </h2>
            <p className="text-sm text-slate-500">
              Busca por fármaco, familia, nutriente, interacción o etiqueta clínica.
            </p>
          </div>
          <span className="inline-flex items-center px-3 py-1 rounded-full text-xs font-bold bg-slate-100 text-slate-700 tabular-nums">
            {filteredFarmacos.length} de {farmacos.length} fármacos
          </span>
        </div>

        {/* Search Input + Family Selector */}
        <div className="grid grid-cols-1 md:grid-cols-12 gap-3">
          <div className="md:col-span-8 relative">
            <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
            <input
              type="search"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder='Ej. "toronja", "potasio", "vitamina K", "warfarina", "sonda"...'
              className="w-full pl-10 pr-10 py-3 rounded-xl border border-slate-300 bg-slate-50/50 focus:bg-white text-sm text-slate-900 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-crimson-700/20 focus:border-crimson-700 transition"
            />
            {query && (
              <button
                type="button"
                onClick={() => setQuery('')}
                aria-label="Limpiar búsqueda"
                className="absolute right-3 top-1/2 -translate-y-1/2 p-1 rounded-lg text-slate-400 hover:text-slate-700 hover:bg-slate-100 cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            )}
          </div>

          <div className="md:col-span-4 relative">
            <Filter className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
            <select
              aria-label="Filtrar por familia farmacológica"
              value={selectedFamily}
              onChange={(e) => setSelectedFamily(e.target.value)}
              className="w-full pl-10 pr-8 py-3 rounded-xl border border-slate-300 bg-slate-50/50 focus:bg-white text-sm text-slate-800 focus:outline-none focus:ring-2 focus:ring-clinical-600/20 focus:border-clinical-600 transition cursor-pointer"
            >
              <option value="ALL">Todas las familias ({families.length})</option>
              {families.map((fam) => (
                <option key={fam} value={fam}>
                  {fam}
                </option>
              ))}
            </select>
          </div>
        </div>

        {/* Quick Interaction Chips */}
        <div className="space-y-2">
          <div className="flex items-center justify-between gap-2">
            <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-slate-500">
              <Sparkles className="w-3.5 h-3.5 text-crimson-700" />
              Interacciones frecuentes:
            </span>
            {hasActiveFilters && (
              <button
                type="button"
                onClick={clearFilters}
                className="text-xs font-semibold text-crimson-800 hover:underline cursor-pointer"
              >
                Limpiar filtros
              </button>
            )}
          </div>

          <div className="flex flex-wrap gap-2">
            {VADEMECUM_QUICK_CHIPS.map((chip) => {
              const isSelected = selectedChipId === chip.id;
              return (
                <button
                  key={chip.id}
                  type="button"
                  onClick={() => setSelectedChipId(isSelected ? null : chip.id)}
                  className={`px-3 py-1.5 rounded-full text-xs font-semibold border transition cursor-pointer ${
                    isSelected
                      ? 'bg-crimson-800 border-crimson-800 text-white shadow-xs'
                      : 'bg-slate-50 border-slate-200 text-slate-700 hover:border-clinical-500 hover:bg-clinical-50 hover:text-clinical-900'
                  }`}
                >
                  {chip.label}
                </button>
              );
            })}
          </div>
        </div>
      </section>

      {/* Results List */}
      {filteredFarmacos.length === 0 ? (
        <div className="bg-white rounded-2xl border border-dashed border-slate-300 p-10 text-center space-y-3">
          <p className="text-sm font-medium text-slate-700">
            No se encontraron fármacos con los filtros seleccionados.
          </p>
          <p className="text-xs text-slate-500">
            Prueba con otro término o limpia los filtros activos para ver todo el vademécum.
          </p>
          {hasActiveFilters && (
            <button
              type="button"
              onClick={clearFilters}
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-crimson-800 hover:bg-crimson-900 text-white text-xs font-semibold transition cursor-pointer"
            >
              Mostrar todos los fármacos
            </button>
          )}
        </div>
      ) : (
        <div className="space-y-3.5">
          {filteredFarmacos.map((farmaco, idx) => (
            <DrugCard
              key={farmaco.id || `${farmaco.nombre}-${idx}`}
              farmaco={farmaco}
              showSessionBadge
              onGoToSession={onGoToSession}
            />
          ))}
        </div>
      )}
    </div>
  );
};
