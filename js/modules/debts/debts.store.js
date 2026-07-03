/**
 * modules/debts/debts.store.js
 * Cubre préstamos y tarjetas de crédito con el mismo modelo:
 * - "originalAmount": monto inicial del préstamo, o cupo de la tarjeta
 * - "balance": saldo que aún se debe, o monto utilizado del cupo
 * Si la deuda está vinculada a una cuenta, cada pago descuenta el saldo
 * de esa cuenta (misma dependencia explícita que usan goals y transactions).
 */
import { createCollection } from '../../core/db.js';
import { emit } from '../../core/eventBus.js';
import { AccountsStore } from '../accounts/accounts.store.js';

const debts = createCollection('debts.items');
const payments = createCollection('debts.payments');

export const DebtsStore = {
  all(){ return debts.all().slice().sort((a, b) => b.createdAt - a.createdAt); },
  get(id){ return debts.find(id); },

  create({ name, type, lender, originalAmount, balance, rate, payment, dueDay, accountId }){
    const record = debts.insert({
      name,
      type: type || 'loan',
      lender: lender || '',
      originalAmount: Number(originalAmount) || 0,
      balance: Number(balance) || 0,
      rate: rate ? Number(rate) : null,
      payment: payment ? Number(payment) : null,
      dueDay: dueDay ? Number(dueDay) : null,
      accountId: accountId || null
    });
    emit('debts:changed');
    return record;
  },

  remove(id){
    debts.remove(id);
    payments.removeWhere(p => p.debtId === id);
    emit('debts:changed');
  },

  addPayment({ debtId, amount, date, description }){
    amount = Number(amount);
    const debt = debts.find(debtId);
    if(!debt) return null;
    payments.insert({ debtId, amount, date, description });
    const newBalance = Math.max(0, debt.balance - amount);
    debts.update(debtId, { balance: newBalance });
    if(debt.accountId) AccountsStore.applyDelta(debt.accountId, -amount);
    emit('debts:changed');
    return debts.find(debtId);
  },

  paymentsFor(debtId){
    return payments.where(p => p.debtId === debtId).sort((a, b) => b.date.localeCompare(a.date));
  },

  /** % pagado (préstamo) o % del cupo usado (tarjeta) — misma escala visual, distinto significado. */
  progress(debt){
    if(debt.originalAmount <= 0) return { pct: 0 };
    if(debt.type === 'credit_card'){
      return { pct: Math.min(100, Math.round(debt.balance / debt.originalAmount * 100)) };
    }
    const paid = debt.originalAmount - debt.balance;
    return { pct: Math.min(100, Math.max(0, Math.round(paid / debt.originalAmount * 100))) };
  },

  totalBalance(){ return debts.all().reduce((s, d) => s + d.balance, 0); },
  count(){ return debts.all().length; }
};
