import Papa from 'papaparse';
import { CSV_URLS } from '../config/endpoints';
import type {
  CasoClinico,
  CourseData,
  Farmaco,
  GlosarioItem,
  Pregunta,
  Sesion,
} from '../types/course';
import { parseSessionNumber } from '../utils/text';

type RawRow = Record<string, string | undefined>;

function cleanCell(val: string | undefined): string {
  return (val ?? '').replace(/\r\n/g, '\n').trim();
}

function isRowActive(row: RawRow): boolean {
  const val = cleanCell(row.activo).toUpperCase();
  return val === 'SI';
}

async function fetchAndParseCsv(url: string, forceRefresh = false): Promise<RawRow[]> {
  const targetUrl = forceRefresh ? `${url}&_ts=${Date.now()}` : url;
  const response = await fetch(targetUrl, {
    cache: forceRefresh ? 'no-store' : 'default',
  });

  if (!response.ok) {
    throw new Error(`Error al descargar datos (${response.status})`);
  }

  const csvText = await response.text();
  if (!csvText.trim()) {
    return [];
  }

  const parsed = Papa.parse<RawRow>(csvText, {
    header: true,
    skipEmptyLines: 'greedy',
    transformHeader: (header) => header.replace(/^\uFEFF/, '').trim(),
  });

  return parsed.data.filter((row) => row && isRowActive(row));
}

export async function fetchAllCourseData(forceRefresh = false): Promise<CourseData> {
  const [sesionesRaw, glosarioRaw, farmacosRaw, casosRaw, cuestionarioRaw] = await Promise.all([
    fetchAndParseCsv(CSV_URLS.sesiones, forceRefresh),
    fetchAndParseCsv(CSV_URLS.glosario, forceRefresh),
    fetchAndParseCsv(CSV_URLS.farmacos, forceRefresh),
    fetchAndParseCsv(CSV_URLS.casos_clinicos, forceRefresh),
    fetchAndParseCsv(CSV_URLS.cuestionario, forceRefresh),
  ]);

  const sesiones: Sesion[] = sesionesRaw
    .map((r) => ({
      id_sesion: cleanCell(r.id_sesion),
      modulo: cleanCell(r.modulo) || 'Módulo General',
      titulo: cleanCell(r.titulo),
      enfoque_practica: cleanCell(r.enfoque_practica),
      resultado_aprendizaje: cleanCell(r.resultado_aprendizaje),
      evidencia_aprendizaje: cleanCell(r.evidencia_aprendizaje),
      activo: cleanCell(r.activo),
      actualizado_el: cleanCell(r.actualizado_el),
    }))
    .filter((s) => s.id_sesion.length > 0 && s.titulo.length > 0)
    .sort((a, b) => parseSessionNumber(a.id_sesion) - parseSessionNumber(b.id_sesion));

  const glosario: GlosarioItem[] = glosarioRaw
    .map((r) => ({
      id_sesion: cleanCell(r.id_sesion),
      termino: cleanCell(r.termino),
      definicion: cleanCell(r.definicion),
      etiquetas: cleanCell(r.etiquetas),
      activo: cleanCell(r.activo),
      actualizado_el: cleanCell(r.actualizado_el),
    }))
    .filter((g) => g.termino.length > 0);

  const farmacos: Farmaco[] = farmacosRaw
    .map((r, index) => ({
      id: cleanCell(r.id) || `farmaco-${index + 1}`,
      id_sesion: cleanCell(r.id_sesion),
      familia: cleanCell(r.familia),
      nombre: cleanCell(r.nombre),
      diana_molecular: cleanCell(r.diana_molecular),
      efecto_principal: cleanCell(r.efecto_principal),
      interaccion_alimento_nutriente: cleanCell(r.interaccion_alimento_nutriente),
      pauta_administracion: cleanCell(r.pauta_administracion),
      recomendacion_nutricional: cleanCell(r.recomendacion_nutricional),
      etiquetas: cleanCell(r.etiquetas),
      activo: cleanCell(r.activo),
      actualizado_el: cleanCell(r.actualizado_el),
    }))
    .filter((f) => f.nombre.length > 0);

  const casos_clinicos: CasoClinico[] = casosRaw
    .map((r, index) => ({
      id_caso: cleanCell(r.id_caso) || `caso-${index + 1}`,
      id_sesion: cleanCell(r.id_sesion),
      titulo: cleanCell(r.titulo),
      enunciado: cleanCell(r.enunciado),
      pregunta: cleanCell(r.pregunta),
      respuesta_explicada: cleanCell(r.respuesta_explicada),
      activo: cleanCell(r.activo),
      actualizado_el: cleanCell(r.actualizado_el),
    }))
    .filter((c) => c.titulo.length > 0 || c.enunciado.length > 0);

  const cuestionario: Pregunta[] = cuestionarioRaw
    .map((r, index) => ({
      id_pregunta: cleanCell(r.id_pregunta) || `preg-${index + 1}`,
      id_sesion: cleanCell(r.id_sesion),
      pregunta: cleanCell(r.pregunta),
      opcion_a: cleanCell(r.opcion_a),
      opcion_b: cleanCell(r.opcion_b),
      opcion_c: cleanCell(r.opcion_c),
      opcion_d: cleanCell(r.opcion_d),
      correcta: cleanCell(r.correcta),
      justificacion: cleanCell(r.justificacion),
      activo: cleanCell(r.activo),
      actualizado_el: cleanCell(r.actualizado_el),
    }))
    .filter((q) => q.pregunta.length > 0);

  return {
    sesiones,
    glosario,
    farmacos,
    casos_clinicos,
    cuestionario,
    fetchedAt: new Date().toISOString(),
  };
}
