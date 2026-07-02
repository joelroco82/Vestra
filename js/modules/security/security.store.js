/**
 * modules/security/security.store.js
 * Estado persistente del módulo de seguridad. Nadie fuera de este
 * módulo debería leer/escribir el PIN directamente.
 */
import { createKV } from '../../core/db.js';

const pinKV = createKV('security.pin', null);

export const SecurityStore = {
  getPin(){ return pinKV.get(); },
  setPin(pin){ pinKV.set(pin); },
  hasPin(){ return Boolean(pinKV.get()); }
};
