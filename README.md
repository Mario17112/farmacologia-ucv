# Farmacología e Interacciones Alimentarias — Nutrición UCV (PWA)

Aplicación web educativa progresiva (PWA), responsive (móvil, tablet y escritorio), diseñada para la **Escuela Profesional de Nutrición (UCV)**.

## Características principales

- **Control de acceso (1 código por dispositivo):** Genera un `device_id` (UUID) en `localStorage`, valida el código de acceso vía `POST` (`Content-Type: text/plain`) contra Google Apps Script y realiza revalidación en segundo plano al recargar la app.
- **Datos en vivo desde Google Sheets (`BD_Farmacologia_UCV`):** Descarga y parsea en paralelo los 5 archivos CSV con PapaParse filtrando estrictamente registros con `activo = "SI"`, con caché en `localStorage` para uso rápido y resiliente en móvil.
- **4 módulos de estudio:**
  1. **Sesiones (1 a 15):** Agrupadas en los 3 módulos del curso, con indicador de progreso y 4 pestañas internas (Fármacos, Glosario con buscador, Casos Clínicos con análisis desplegable y Mini-Quiz con retroalimentación inmediata).
  2. **Vademécum / Buscador:** Búsqueda global en tiempo real insensible a tildes + chips rápidos (`Toronja`, `Vitamina K`, `Calcio / Lácteos`, `Alcohol`, `Potasio`, `Sonda / SNE`).
  3. **Flashcards:** Selector por sesión y tipo (`Fármacos` / `Glosario`), animación de giro 3D, navegación, atajos de teclado y mezcla aleatoria.
  4. **Simulador de Examen:** Alcance por sesión, módulo o simulacro global, selección de cantidad (5, 10, 20 o todas), calificación sobre 20 y porcentaje, revisión con justificaciones e historial guardado en `localStorage`.
- **PWA instalable:** Manifiesto web y Service Worker configurados con `vite-plugin-pwa`.

## Desarrollo local

```bash
npm install
npm run dev
```

## Compilación para producción

```bash
npm run build
npm run preview
```
