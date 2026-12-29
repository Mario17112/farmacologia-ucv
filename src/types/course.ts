export interface Sesion {
  id_sesion: string;
  modulo: string;
  titulo: string;
  enfoque_practica: string;
  resultado_aprendizaje: string;
  evidencia_aprendizaje: string;
  activo: string;
  actualizado_el: string;
}

export interface GlosarioItem {
  id_sesion: string;
  termino: string;
  definicion: string;
  etiquetas: string;
  activo: string;
  actualizado_el: string;
}

export interface Farmaco {
  id: string;
  id_sesion: string;
  familia: string;
  nombre: string;
  diana_molecular: string;
  efecto_principal: string;
  interaccion_alimento_nutriente: string;
  pauta_administracion: string;
  recomendacion_nutricional: string;
  etiquetas: string;
  activo: string;
  actualizado_el: string;
}

export interface CasoClinico {
  id_caso: string;
  id_sesion: string;
  titulo: string;
  enunciado: string;
  pregunta: string;
  respuesta_explicada: string;
  activo: string;
  actualizado_el: string;
}

export interface Pregunta {
  id_pregunta: string;
  id_sesion: string;
  pregunta: string;
  opcion_a: string;
  opcion_b: string;
  opcion_c: string;
  opcion_d: string;
  correcta: string;
  justificacion: string;
  activo: string;
  actualizado_el: string;
}

export interface CourseData {
  sesiones: Sesion[];
  glosario: GlosarioItem[];
  farmacos: Farmaco[];
  casos_clinicos: CasoClinico[];
  cuestionario: Pregunta[];
  fetchedAt: string;
}

export interface StoredLicense {
  codigo: string;
  alumno: string;
  validatedAt: string;
  mensaje?: string;
}

export type OptionLetter = 'A' | 'B' | 'C' | 'D';

export interface ExamAttempt {
  id: string;
  date: string;
  scopeLabel: string;
  totalQuestions: number;
  correctCount: number;
  score20: number;
  percentage: number;
}

export type MainTab = 'sesiones' | 'vademecum' | 'flashcards' | 'examen';

export type QuickFilterChip = {
  id: string;
  label: string;
  keywords: string[];
};
