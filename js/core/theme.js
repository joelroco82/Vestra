/**
 * core/theme.js
 * Chart.js no puede leer variables CSS directamente en todas sus opciones,
 * así que esta es la única copia en JS de los colores de tokens.css.
 * Si cambia la paleta, se actualiza aquí Y en tokens.css.
 */
export const THEME = {
  bg: '#0B1220',
  bgElevated: '#131C30',
  bgElevated2: '#1B2540',
  border: '#232F47',
  text: '#F3F5F9',
  textSoft: '#8B98B0',
  mint: '#00D9A3',
  cyan: '#22D3EE',
  purple: '#7C5CFC',
  coral: '#FF6B5B',
  amber: '#FBBF24',
  chartPalette: ['#22D3EE', '#FF6B5B', '#FBBF24', '#00D9A3', '#7C5CFC', '#8B98B0']
};

/** Configura los valores por defecto de Chart.js una sola vez, al arrancar la app. */
export function applyChartTheme(){
  if(typeof Chart === 'undefined' || !Chart.defaults) return;
  Chart.defaults.color = THEME.textSoft;
  if(Chart.defaults.font) Chart.defaults.font.family = "'Sora', sans-serif";
  Chart.defaults.borderColor = THEME.border;
}
