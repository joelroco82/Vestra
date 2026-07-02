/**
 * core/eventBus.js
 * Bus de eventos simple (publish/subscribe). Permite que un módulo
 * anuncie algo ("transaction:created") sin conocer quién más lo escucha,
 * y que otros módulos reaccionen sin acoplarse directamente.
 * Útil, por ejemplo, para que el dashboard se refresque cuando
 * cualquier módulo registra un movimiento nuevo.
 */

const listeners = new Map();

export function on(event, handler){
  if(!listeners.has(event)) listeners.set(event, new Set());
  listeners.get(event).add(handler);
  return () => listeners.get(event)?.delete(handler);
}

export function emit(event, payload){
  (listeners.get(event) || []).forEach(handler => handler(payload));
}
