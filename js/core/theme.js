/**
 * core/theme.js
 * Chart.js no puede leer variables CSS directamente en todas sus opciones,
 * así que esta es la única copia en JS de los colores de tokens.css.
 * Si cambia la paleta, se actualiza aquí Y en tokens.css.
 */
export const THEME = {
  bg: '#081C2A',
  bgElevated: '#0F2739',
  bgElevated2: '#15304A',
  border: '#1E3B52',
  text: '#F5F7FA',
  textSoft: '#93A5B8',
  mint: '#00C896',
  cyan: '#38BDF8',
  purple: '#8B5CF6',
  coral: '#FF5C5C',
  amber: '#FFB84D',
  chartPalette: ['#38BDF8', '#FF5C5C', '#FFB84D', '#00C896', '#8B5CF6', '#93A5B8']
};

/** Configura los valores por defecto de Chart.js una sola vez, al arrancar la app. */
export function applyChartTheme(){
  if(typeof Chart === 'undefined' || !Chart.defaults) return;
  Chart.defaults.color = THEME.textSoft;
  if(Chart.defaults.font) Chart.defaults.font.family = "'Sora', sans-serif";
  Chart.defaults.borderColor = THEME.border;
}
