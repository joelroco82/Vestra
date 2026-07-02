/**
 * modules/budgets/budgets.store.js
 * Depende de TransactionsStore.spentInCategory() para saber cuánto
 * se ha gastado — dependencia explícita y unidireccional, no oculta.
 */
import { createCollection } from '../../core/db.js';
import { emit } from '../../core/eventBus.js';
import { TransactionsStore } from '../transactions/transactions.store.js';

const budgets = createCollection('budgets.items');

export const BudgetsStore = {
  forMonth(monthYear){
    return budgets.all().filter(b => b.monthYear === monthYear);
  },

  set({ category, monthYear, amount }){
    const existing = budgets.all().find(b => b.category === category && b.monthYear === monthYear);
    const result = existing
      ? budgets.update(existing.id, { amount: Number(amount) })
      : budgets.insert({ category, monthYear, amount: Number(amount) });
    emit('budgets:changed');
    return result;
  },

  remove(id){
    budgets.remove(id);
    emit('budgets:changed');
  },

  /** Progreso de cada presupuesto del mes, ya cruzado con lo gastado. */
  progressForMonth(monthYear){
    return this.forMonth(monthYear).map(b => {
      const spent = TransactionsStore.spentInCategory(b.category, monthYear);
      return { ...b, spent, pct: b.amount > 0 ? Math.min(100, Math.round(spent / b.amount * 100)) : 0 };
    });
  }
};
