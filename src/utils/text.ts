import type { OptionLetter, Pregunta } from '../types/course';

/**
 * Normalizes Spanish text for accent-insensitive, case-insensitive search.
 */
export function normalizeSearchText(value: string): string {
  return (value || '')
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .trim();
}

/**
 * Extracts a numeric session order from strings like "1", "01", "S1", "Sesión 12".
 */
export function parseSessionNumber(idSesion: string): number {
  const match = String(idSesion ?? '').match(/\d+/);
  return match ? parseInt(match[0], 10) : Number.MAX_SAFE_INTEGER;
}

/**
 * Canonical key for matching session IDs across CSV tables (e.g. "01" and "1" -> "1").
 */
export function canonicalSessionKey(idSesion: string): string {
  const raw = String(idSesion ?? '').trim();
  const num = parseSessionNumber(raw);
  if (num !== Number.MAX_SAFE_INTEGER) {
    return String(num);
  }
  return normalizeSearchText(raw);
}

/**
 * Splits a tag field separated by commas, semicolons, or pipes.
 */
export function splitTags(raw: string): string[] {
  if (!raw) return [];
  return raw
    .split(/[,;|]/)
    .map((t) => t.trim())
    .filter(Boolean);
}

/**
 * Normalizes the `correcta` column into 'A' | 'B' | 'C' | 'D'.
 */
export function normalizeCorrectOption(raw: string): OptionLetter {
  const cleaned = normalizeSearchText(raw).toUpperCase().replace(/[^A-Z]/g, '');
  if (cleaned === 'A' || cleaned === 'OPCIONA') return 'A';
  if (cleaned === 'B' || cleaned === 'OPCIONB') return 'B';
  if (cleaned === 'C' || cleaned === 'OPCIONC') return 'C';
  if (cleaned === 'D' || cleaned === 'OPCIOND') return 'D';
  const first = cleaned.charAt(0);
  if (first === 'A' || first === 'B' || first === 'C' || first === 'D') {
    return first;
  }
  return 'A';
}

export function getQuestionOptions(q: Pregunta): { letter: OptionLetter; text: string }[] {
  const all: { letter: OptionLetter; text: string }[] = [
    { letter: 'A', text: q.opcion_a },
    { letter: 'B', text: q.opcion_b },
    { letter: 'C', text: q.opcion_c },
    { letter: 'D', text: q.opcion_d },
  ];
  return all.filter((opt) => opt.text.trim().length > 0);
}

export function formatShortDateTime(iso: string): string {
  try {
    const date = new Date(iso);
    if (Number.isNaN(date.getTime())) return iso;
    return new Intl.DateTimeFormat('es-PE', {
      day: '2-digit',
      month: 'short',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    }).format(date);
  } catch {
    return iso;
  }
}
