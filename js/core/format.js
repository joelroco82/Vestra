/**
 * core/format.js
 * Utilidades de formato compartidas por todos los módulos.
 */

export function formatCOP(n){
  const v = Math.round(Number(n) || 0);
  return '$' + v.toLocaleString('es-CO');
}

export function todayStr(){
  return new Date().toISOString().slice(0, 10);
}

export function monthKey(dateStr){
  return dateStr.slice(0, 7);
}

export function currentMonthKey(){
  return new Date().toISOString().slice(0, 7);
}

export function monthLabel(monthYear){
  const [y, m] = monthYear.split('-');
  const names = ['Enero','Febrero','Marzo','Abril','Mayo','Junio','Julio',
                 'Agosto','Septiembre','Octubre','Noviembre','Diciembre'];
  return `${names[parseInt(m, 10) - 1]} ${y}`;
}
