/**
 * modules/goals/goals.store.js
 * Metas de ahorro con aportes. Si una meta está vinculada a una cuenta,
 * cada aporte descuenta el saldo de esa cuenta (dependencia explícita
 * con AccountsStore, igual que hace transactions.store.js).
 */
import { createCollection } from '../../core/db.js';
import { emit } from '../../core/eventBus.js';
import { AccountsStore } from '../accounts/accounts.store.js';

const goals = createCollection('goals.items');
const contributions = createCollection('goals.contributions');

export const GoalsStore = {
  all(){ return goals.all().slice().sort((a, b) => b.createdAt - a.createdAt); },
  get(id){ return goals.find(id); },

  create({ name, type, targetAmount, targetDate, monthlyContribution, accountId }){
    const record = goals.insert({
      name,
      type: type || 'other',
      targetAmount: Number(targetAmount) || 0,
      savedAmount: 0,
      targetDate: targetDate || null,
      monthlyContribution: Number(monthlyContribution) || 0,
      accountId: accountId || null
    });
    emit('goals:changed');
    return record;
  },

  remove(id){
    goals.remove(id);
    contributions.removeWhere(c => c.goalId === id);
    emit('goals:changed');
  },

  addContribution({ goalId, amount, date, description }){
    amount = Number(amount);
    const goal = goals.find(goalId);
    if(!goal) return null;
    contributions.insert({ goalId, amount, date, description });
    goals.update(goalId, { savedAmount: goal.savedAmount + amount });
    if(goal.accountId) AccountsStore.applyDelta(goal.accountId, -amount);
    emit('goals:changed');
    return goals.find(goalId);
  },

  contributionsFor(goalId){
    return contributions.where(c => c.goalId === goalId).sort((a, b) => b.date.localeCompare(a.date));
  },

  /** Progreso derivado: % avanzado, monto restante y meses estimados si hay aporte mensual. */
  progress(goal){
    const pct = goal.targetAmount > 0 ? Math.min(100, Math.round(goal.savedAmount / goal.targetAmount * 100)) : 0;
    const remaining = Math.max(0, goal.targetAmount - goal.savedAmount);
    const monthsLeft = goal.monthlyContribution > 0 ? Math.ceil(remaining / goal.monthlyContribution) : null;
    return { pct, remaining, monthsLeft };
  },

  count(){ return goals.all().length; }
};
