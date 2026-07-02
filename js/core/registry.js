/**
 * core/registry.js
 * Registro central de módulos. Cada módulo de dominio se anota aquí
 * una sola vez al arrancar la app (ver app.js). Ni el router ni los
 * demás módulos necesitan conocerse entre sí: solo consultan el registro.
 *
 * Para agregar un módulo nuevo en el futuro (metas, deudas, etc.) NO se
 * toca este archivo ni los módulos existentes — solo se crea la carpeta
 * del módulo y se agrega una línea en app.js.
 */

const modules = new Map();

export function registerModule(mod){
  if(!mod || !mod.id) throw new Error('[registry] Todo módulo requiere un "id" único');
  if(modules.has(mod.id)) throw new Error(`[registry] Módulo duplicado: "${mod.id}"`);
  modules.set(mod.id, mod);
}

export function getModule(id){
  return modules.get(id) || null;
}

export function getAllModules(){
  return [...modules.values()];
}

/** Módulos que deben aparecer como botón en la barra inferior, ordenados. */
export function getNavModules(){
  return getAllModules()
    .filter(m => m.nav)
    .sort((a, b) => (a.nav.order ?? 99) - (b.nav.order ?? 99));
}

/** Acciones rápidas que cada módulo aporta al menú "+" (Nuevo ingreso, Nueva cuenta, etc). */
export function getQuickActions(){
  return getAllModules().flatMap(m =>
    (m.quickActions || []).map(action => ({ ...action, moduleId: m.id }))
  );
}
