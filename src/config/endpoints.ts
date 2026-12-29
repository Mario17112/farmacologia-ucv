import type { QuickFilterChip } from '../types/course';

export const LICENSE_API_URL =
  'https://script.google.com/macros/s/AKfycbybsuFHEtI2p_s3qXVZHOyO9M_lktLmugciCwv6ibOi8Dl58dwzwDSa_insOiNV293szg/exec';

const CSV_BASE =
  'https://docs.google.com/spreadsheets/d/e/2PACX-1vTGEW2ULSD3UQU4f0MrWjwo0sbH74C3QcYHy4IgrxOYFkNZ3CIX221tyn930i6FGqtP8kXQni-x0cQs/pub';

export const CSV_URLS = {
  sesiones: `${CSV_BASE}?gid=0&single=true&output=csv`,
  glosario: `${CSV_BASE}?gid=1&single=true&output=csv`,
  farmacos: `${CSV_BASE}?gid=2&single=true&output=csv`,
  casos_clinicos: `${CSV_BASE}?gid=3&single=true&output=csv`,
  cuestionario: `${CSV_BASE}?gid=4&single=true&output=csv`,
} as const;

export const VADEMECUM_QUICK_CHIPS: QuickFilterChip[] = [
  {
    id: 'toronja',
    label: 'Toronja',
    keywords: ['toronja', 'pomelo', 'grapefruit'],
  },
  {
    id: 'vitamina-k',
    label: 'Vitamina K',
    keywords: ['vitamina k', 'vit k', 'filoquinona', 'verduras de hoja verde', 'espinaca'],
  },
  {
    id: 'calcio-lacteos',
    label: 'Calcio / Lácteos',
    keywords: ['calcio', 'lacteo', 'lacteos', 'leche', 'yogur', 'queso', 'quelacion'],
  },
  {
    id: 'alcohol',
    label: 'Alcohol',
    keywords: ['alcohol', 'etanol', 'disulfiram', 'bebidas alcoholicas'],
  },
  {
    id: 'potasio',
    label: 'Potasio',
    keywords: ['potasio', 'hiperpotasemia', 'hipopotasemia', 'hiperkalemia', 'hipokalemia', 'k+'],
  },
  {
    id: 'sonda-sne',
    label: 'Sonda / SNE',
    keywords: ['sonda', 'sne', 'sng', 'nutricion enteral', 'enteral', 'formula enteral'],
  },
];
