/**
 * modules/transactions/transactions.store.js
 * Única fuente de verdad sobre movimientos (ingresos, gastos, transferencias).
 * Depende explícitamente de AccountsStore para mantener los saldos —
 * esa es la única dependencia cruzada entre estos dos módulos, y queda
 * declarada aquí mismo, no escondida en el router ni en la UI.
 */
import { createCollection } from '../../core/db.js';
import { emit } from '../../core/eventBus.js';
import { monthKey } from '../../core/format.js';
import { AccountsStore } from '../accounts/accounts.store.js';

const transactions = createCollection('transactions.items');

export const TransactionsStore = {
  all(){
    return transactions.all().slice().sort((a, b) =>
      b.date.localeCompare(a.date) || b.createdAt - a.createdAt
    );
  },

  addIncome({ date, amount, category, accountId, description }){
    amount = Number(amount);
    const t = transactions.insert({ type: 'income', date, amount, category, accountId, description });
    AccountsStore.applyDelta(accountId, amount);
    emit('transactions:changed');
    return t;
  },

  addExpense({ date, amount, category, subcategory, accountId, description }){
    amount = Number(amount);
    const t = transactions.insert({ type: 'expense', date, amount, category, subcategory, accountId, description });
    AccountsStore.applyDelta(accountId, -amount);
    emit('transactions:changed');
    return t;
  },

  addTransfer({ date, amount, accountId, toAccountId, description }){
    amount = Number(amount);
    const t = transactions.insert({ type: 'transfer', date, amount, accountId, toAccountId, description });
    AccountsStore.applyDelta(accountId, -amount);
    AccountsStore.applyDelta(toAccountId, amount);
    emit('transactions:changed');
    return t;
  },

  remove(id){
    const t = transactions.find(id);
    if(!t) return;
    if(t.type === 'income') AccountsStore.applyDelta(t.accountId, -t.amount);
    if(t.type === 'expense') AccountsStore.applyDelta(t.accountId, t.amount);
    if(t.type === 'transfer'){
      AccountsStore.applyDelta(t.accountId, t.amount);
      AccountsStore.applyDelta(t.toAccountId, -t.amount);
    }
    transactions.remove(id);
    emit('transactions:changed');
  },

  // ---- Agregados usados por otros módulos (dashboard, presupuestos) ----
  monthTotals(monthYear){
    const txs = transactions.all().filter(t => monthKey(t.date) === monthYear);
    return {
      income: txs.filter(t => t.type === 'income').reduce((s, t) => s + t.amount, 0),
      expense: txs.filter(t => t.type === 'expense').reduce((s, t) => s + t.amount, 0)
    };
  },

  spentInCategory(category, monthYear){
    return transactions.all()
      .filter(t => t.type === 'expense' && t.category === category && monthKey(t.date) === monthYear)
      .reduce((s, t) => s + t.amount, 0);
  },

  expenseByCategory(monthYear){
    const map = {};
    transactions.all()
      .filter(t => t.type === 'expense' && monthKey(t.date) === monthYear)
      .forEach(t => { map[t.category] = (map[t.category] || 0) + t.amount; });
    return map;
  }
};
