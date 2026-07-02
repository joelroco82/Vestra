/**
 * modules/accounts/accounts.store.js
 * Única fuente de verdad sobre las cuentas. Otros módulos (transacciones,
 * dashboard) importan estas funciones en vez de tocar localStorage.
 */
import { createCollection } from '../../core/db.js';
import { emit } from '../../core/eventBus.js';

const accounts = createCollection('accounts.items');

export const AccountsStore = {
  all(){ return accounts.all(); },
  get(id){ return accounts.find(id); },

  create({ name, type, initialBalance }){
    const record = accounts.insert({ name, type, balance: Number(initialBalance) || 0 });
    emit('accounts:changed');
    return record;
  },

  remove(id){
    accounts.remove(id);
    emit('accounts:changed');
  },

  /** Usado por el módulo de transacciones para acreditar/debitar saldo. */
  applyDelta(id, delta){
    const acc = accounts.find(id);
    if(!acc) return null;
    const updated = accounts.update(id, { balance: acc.balance + delta });
    emit('accounts:changed');
    return updated;
  },

  totalBalance(){
    return accounts.all().reduce((sum, a) => sum + a.balance, 0);
  },

  count(){ return accounts.all().length; }
};
