import type { CourseData, ExamAttempt, StoredLicense } from '../types/course';

const KEYS = {
  DEVICE_ID: 'farma_ucv_v1_device_id',
  LICENSE: 'farma_ucv_v1_license',
  COURSE_CACHE: 'farma_ucv_v1_course_cache',
  COMPLETED_SESSIONS: 'farma_ucv_v1_completed_sessions',
  EXAM_HISTORY: 'farma_ucv_v1_exam_history',
} as const;

function safeGetItem(key: string): string | null {
  try {
    return window.localStorage.getItem(key);
  } catch {
    return null;
  }
}

function safeSetItem(key: string, value: string): boolean {
  try {
    window.localStorage.setItem(key, value);
    return true;
  } catch {
    return false;
  }
}

function safeRemoveItem(key: string): void {
  try {
    window.localStorage.removeItem(key);
  } catch {
    // Ignore storage errors
  }
}

function generateUuidFallback(): string {
  if (typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function') {
    return crypto.randomUUID();
  }
  return 'xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx'.replace(/[xy]/g, (c) => {
    const r = (Math.random() * 16) | 0;
    const v = c === 'x' ? r : (r & 0x3) | 0x8;
    return v.toString(16);
  });
}

export function getOrCreateDeviceId(): string {
  const existing = safeGetItem(KEYS.DEVICE_ID);
  if (existing && existing.trim().length >= 8) {
    return existing;
  }
  const newId = generateUuidFallback();
  safeSetItem(KEYS.DEVICE_ID, newId);
  return newId;
}

export function getStoredLicense(): StoredLicense | null {
  const raw = safeGetItem(KEYS.LICENSE);
  if (!raw) return null;
  try {
    const parsed = JSON.parse(raw) as StoredLicense;
    if (parsed && typeof parsed.codigo === 'string' && parsed.codigo.trim().length > 0) {
      return parsed;
    }
    return null;
  } catch {
    return null;
  }
}

export function saveStoredLicense(license: StoredLicense): void {
  safeSetItem(KEYS.LICENSE, JSON.stringify(license));
}

export function clearStoredLicense(): void {
  safeRemoveItem(KEYS.LICENSE);
}

export function getCachedCourseData(): CourseData | null {
  const raw = safeGetItem(KEYS.COURSE_CACHE);
  if (!raw) return null;
  try {
    const parsed = JSON.parse(raw) as CourseData;
    if (
      parsed &&
      Array.isArray(parsed.sesiones) &&
      Array.isArray(parsed.glosario) &&
      Array.isArray(parsed.farmacos) &&
      Array.isArray(parsed.casos_clinicos) &&
      Array.isArray(parsed.cuestionario)
    ) {
      return parsed;
    }
    return null;
  } catch {
    return null;
  }
}

export function saveCachedCourseData(data: CourseData): void {
  safeSetItem(KEYS.COURSE_CACHE, JSON.stringify(data));
}

export function clearCachedCourseData(): void {
  safeRemoveItem(KEYS.COURSE_CACHE);
}

export function getCompletedSessions(): string[] {
  const raw = safeGetItem(KEYS.COMPLETED_SESSIONS);
  if (!raw) return [];
  try {
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed.map(String) : [];
  } catch {
    return [];
  }
}

export function saveCompletedSessions(sessionKeys: string[]): void {
  safeSetItem(KEYS.COMPLETED_SESSIONS, JSON.stringify(Array.from(new Set(sessionKeys))));
}

export function getExamHistory(): ExamAttempt[] {
  const raw = safeGetItem(KEYS.EXAM_HISTORY);
  if (!raw) return [];
  try {
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? (parsed as ExamAttempt[]) : [];
  } catch {
    return [];
  }
}

export function saveExamAttempt(attempt: ExamAttempt): ExamAttempt[] {
  const existing = getExamHistory();
  const updated = [attempt, ...existing].slice(0, 30);
  safeSetItem(KEYS.EXAM_HISTORY, JSON.stringify(updated));
  return updated;
}

export function clearExamHistory(): void {
  safeRemoveItem(KEYS.EXAM_HISTORY);
}
