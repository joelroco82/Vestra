/**
 * modules/transactions/transactions.module.js
 */
import { el } from '../../core/dom.js';
import { todayStr } from '../../core/format.js';
import { TransactionsStore } from './transactions.store.js';
import { EXPENSE_CATEGORIES } from './transactions.constants.js';
import {
  movementsListView, incomeFormView, expenseFormView, transferFormView
} from './transactions.view.js';

function bindBack(node, ctx){
  node.querySelector('#back-btn')?.addEventListener('click', () => ctx.router.go('quickadd'));
  node.querySelector('#goto-new-account')?.addEventListener('click', () => ctx.router.go('accounts', { form: true }));
}

function renderList(ctx){
  const node = el(movementsListView(TransactionsStore.all()));

  node.querySelectorAll('.tx-wrap').forEach(row => {
    let pressTimer;
    const remove = () => {
      if(confirm('¿Eliminar este movimiento?')){
        TransactionsStore.remove(row.dataset.id);
        ctx.toast('Movimiento eliminado');
        ctx.router.refresh();
      }
    };
    row.addEventListener('touchstart', () => { pressTimer = setTimeout(remove, 600); });
    row.addEventListener('touchend', () => clearTimeout(pressTimer));
    row.addEventListener('contextmenu', (e) => { e.preventDefault(); remove(); });
  });

  return node;
}

function renderIncomeForm(ctx){
  const node = el(incomeFormView());
  bindBack(node, ctx);
  const dateInput = node.querySelector('#f-date');
  if(dateInput) dateInput.value = todayStr();

  node.querySelector('#save-income-btn')?.addEventListener('click', () => {
    const amount = node.querySelector('#f-amount').value;
    if(!amount || Number(amount) <= 0){ ctx.toast('Ingresa un valor válido'); return; }
    TransactionsStore.addIncome({
      date: node.querySelector('#f-date').value,
      amount,
      category: node.querySelector('#f-category').value,
      accountId: node.querySelector('#f-account').value,
      description: node.querySelector('#f-desc').value
    });
    ctx.toast('Ingreso registrado');
    ctx.router.go('home');
  });

  return node;
}

function renderExpenseForm(ctx){
  const node = el(expenseFormView());
  bindBack(node, ctx);
  const dateInput = node.querySelector('#f-date');
  if(dateInput) dateInput.value = todayStr();

  const catSelect = node.querySelector('#f-category');
  const subSelect = node.querySelector('#f-subcategory');
  if(catSelect && subSelect){
    const fillSub = () => {
      const subs = EXPENSE_CATEGORIES[catSelect.value] || [];
      subSelect.innerHTML = subs.map(s => `<option>${s}</option>`).join('');
    };
    catSelect.addEventListener('change', fillSub);
    fillSub();
  }

  node.querySelector('#save-expense-btn')?.addEventListener('click', () => {
    const amount = node.querySelector('#f-amount').value;
    if(!amount || Number(amount) <= 0){ ctx.toast('Ingresa un valor válido'); return; }
    TransactionsStore.addExpense({
      date: node.querySelector('#f-date').value,
      amount,
      category: catSelect.value,
      subcategory: subSelect.value,
      accountId: node.querySelector('#f-account').value,
      description: node.querySelector('#f-desc').value
    });
    ctx.toast('Gasto registrado');
    ctx.router.go('home');
  });

  return node;
}

function renderTransferForm(ctx){
  const node = el(transferFormView());
  bindBack(node, ctx);
  const dateInput = node.querySelector('#f-date');
  if(dateInput) dateInput.value = todayStr();

  node.querySelector('#save-transfer-btn')?.addEventListener('click', () => {
    const amount = node.querySelector('#f-amount').value;
    const accountId = node.querySelector('#f-from').value;
    const toAccountId = node.querySelector('#f-to').value;
    if(!amount || Number(amount) <= 0){ ctx.toast('Ingresa un valor válido'); return; }
    if(accountId === toAccountId){ ctx.toast('Elige dos cuentas distintas'); return; }
    TransactionsStore.addTransfer({
      date: node.querySelector('#f-date').value,
      amount, accountId, toAccountId,
      description: node.querySelector('#f-desc').value
    });
    ctx.toast('Transferencia registrada');
    ctx.router.go('home');
  });

  return node;
}

export default {
  id: 'movements',
  nav: { label: 'Movim.', icon: 'arrow-left-right', order: 3 },
  quickActions: [
    { id: 'new-income', label: 'Ingreso', icon: 'arrow-down-left', iconClass: '', formId: 'income' },
    { id: 'new-expense', label: 'Gasto', icon: 'arrow-up-right', iconClass: 'expense', formId: 'expense' },
    { id: 'new-transfer', label: 'Transferencia', icon: 'arrow-left-right', iconClass: 'transfer', formId: 'transfer' }
  ],
  render(ctx, params){
    if(params?.form === 'income') return renderIncomeForm(ctx);
    if(params?.form === 'expense') return renderExpenseForm(ctx);
    if(params?.form === 'transfer') return renderTransferForm(ctx);
    return renderList(ctx);
  }
};
