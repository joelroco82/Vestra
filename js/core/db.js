/**
 * core/db.js
 * Capa de persistencia genérica sobre localStorage.
 * Ningún módulo de dominio debe tocar localStorage directamente:
 * siempre pasa por createKV() o createCollection().
 * Esto permite, el día que se necesite, cambiar el motor de
 * almacenamiento (IndexedDB, sync remoto, etc.) en un solo lugar.
 */

const NAMESPACE = 'mf_v2_';

function read(key, fallback){
  try{
    const raw = localStorage.getItem(NAMESPACE + key);
    return raw !== null ? JSON.parse(raw) : fallback;
  }catch(e){
    console.error(`[db] Error leyendo "${key}"`, e);
    return fallback;
  }
}

function write(key, value){
  try{
    localStorage.setItem(NAMESPACE + key, JSON.stringify(value));
    return true;
  }catch(e){
    console.error(`[db] Error guardando "${key}"`, e);
    return false;
  }
}

export function uid(){
  return Date.now().toString(36) + Math.random().toString(36).slice(2, 7);
}

/** Valor único (ej: PIN de seguridad, preferencias). */
export function createKV(key, initial = null){
  return {
    get(){ return read(key, initial); },
    set(value){ return write(key, value); }
  };
}

/** Colección tipo tabla (ej: cuentas, transacciones, presupuestos). */
export function createCollection(key){
  return {
    all(){ return read(key, []); },
    find(id){ return this.all().find(item => item.id === id) || null; },
    where(predicate){ return this.all().filter(predicate); },
    insert(item){
      const items = this.all();
      const record = { id: uid(), createdAt: Date.now(), ...item };
      items.push(record);
      write(key, items);
      return record;
    },
    update(id, patch){
      const items = this.all();
      const idx = items.findIndex(item => item.id === id);
      if(idx === -1) return null;
      items[idx] = { ...items[idx], ...patch };
      write(key, items);
      return items[idx];
    },
    remove(id){
      write(key, this.all().filter(item => item.id !== id));
    },
    removeWhere(predicate){
      write(key, this.all().filter(item => !predicate(item)));
    }
  };
}

/**
 * Respaldo genérico de TODOS los datos de la app. Vive aquí (no en un
 * módulo de dominio) para que cualquier módulo nuevo que use createKV/
 * createCollection quede incluido automáticamente, sin tener que
 * actualizar el módulo de respaldo cada vez que agreguemos uno.
 * El PIN nunca se incluye: un archivo de respaldo no debe ser una
 * credencial, y restaurarlo no debe poder desbloquear otro dispositivo.
 */
const EXCLUDED_FROM_BACKUP = ['security.pin'];

export function exportAllData(){
  const data = {};
  for(let i = 0; i < localStorage.length; i++){
    const fullKey = localStorage.key(i);
    if(!fullKey || !fullKey.startsWith(NAMESPACE)) continue;
    const shortKey = fullKey.slice(NAMESPACE.length);
    if(EXCLUDED_FROM_BACKUP.includes(shortKey)) continue;
    try{ data[shortKey] = JSON.parse(localStorage.getItem(fullKey)); }
    catch(e){ /* clave corrupta, se omite */ }
  }
  return data;
}

export function importAllData(data){
  if(!data || typeof data !== 'object') throw new Error('Archivo de respaldo inválido');
  Object.entries(data).forEach(([shortKey, value]) => {
    if(EXCLUDED_FROM_BACKUP.includes(shortKey)) return;
    write(shortKey, value);
  });
}
