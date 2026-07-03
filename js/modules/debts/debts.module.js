/**
 * modules/debts/debts.module.js
 */
import { el } from '../../core/dom.js';
import { todayStr } from '../../core/format.js';
import { DebtsStore } from './debts.store.js';
import { debtsListView, debtFormView, debtPaymentFormView } from './debts.view.js';

function renderList(ctx){
  const node = el(debtsListView(DebtsStore.all()));

  node.querySelector('#new-debt-btn')?.addEventListener('click', () => {
    ctx.router.go('debts', { form: 'debt' });
  });

  node.querySelectorAll('.debt-pay-btn').forEach(btn => {
    btn.addEventListener('click', () => {
      ctx.router.go('debts', { form: 'payment', debtId: btn.dataset.id });
    });
  });

  node.querySelectorAll('.del-debt').forEach(btn => {
    btn.addEventListener('click', () => {
      if(confirm('¿Eliminar esta deuda y su historial de pagos?')){
        DebtsStore.remove(btn.dataset.id);
        ctx.toast('Eliminada');
        ctx.router.refresh();
      }
    });
  });

  return node;
}

function renderDebtForm(ctx){
  const node = el(debtFormView());
  node.querySelector('#back-btn').addEventListener('click', () => ctx.router.go('debts'));

  let currentType = 'loan';
  const labels = {
    loan:        { title: 'Nueva deuda', original: 'Monto inicial del préstamo (COP)', balance: 'Saldo actual que debes (COP)', payment: 'Cuota mensual (opcional)', dueday: 'Día de pago del mes (opcional)' },
    credit_card: { title: 'Nueva tarjeta', original: 'Cupo total de la tarjeta (COP)', balance: 'Monto utilizado del cupo (COP)', payment: 'Pago mínimo (opcional)', dueday: 'Día de corte (opcional)' }
  };
  const applyLabels = () => {
    const l = labels[currentType];
    node.querySelector('h2').textContent = l.title;
    node.querySelector('#f-original-label').textContent = l.original;
    node.querySelector('#f-balance-label').textContent = l.balance;
    node.querySelector('#f-payment-label').textContent = l.payment;
    node.querySelector('#f-dueday-label').textContent = l.dueday;
  };

  node.querySelectorAll('#debt-type-toggle button').forEach(btn => {
    btn.addEventListener('click', () => {
      currentType = btn.dataset.type;
      node.querySelectorAll('#debt-type-toggle button').forEach(b => b.classList.toggle('active', b === btn));
      applyLabels();
    });
  });

  node.querySelector('#save-debt-btn').addEventListener('click', () => {
    const name = node.querySelector('#f-name').value.trim();
    const original = node.querySelector('#f-original').value;
    if(!name){ ctx.toast('Ponle un nombre'); return; }
    if(!original || Number(original) <= 0){ ctx.toast('Ingresa un monto válido'); return; }

    DebtsStore.create({
      name,
      type: currentType,
      lender: node.querySelector('#f-lender').value,
      originalAmount: original,
      balance: node.querySelector('#f-balance').value || 0,
      rate: node.querySelector('#f-rate').value,
      payment: node.querySelector('#f-payment').value,
      dueDay: node.querySelector('#f-dueday').value,
      accountId: node.querySelector('#f-account').value || null
    });
    ctx.toast('Guardado');
    ctx.router.go('debts');
  });

  return node;
}

function renderPaymentForm(ctx, debtId){
  const debt = DebtsStore.get(debtId);
  if(!debt){ ctx.router.go('debts'); return el('<div></div>'); }

  const node = el(debtPaymentFormView(debt));
  node.querySelector('#back-btn').addEventListener('click', () => ctx.router.go('debts'));
  const dateInput = node.querySelector('#f-date');
  if(dateInput) dateInput.value = todayStr();

  node.querySelector('#save-payment-btn').addEventListener('click', () => {
    const amount = node.querySelector('#f-amount').value;
    if(!amount || Number(amount) <= 0){ ctx.toast('Ingresa un valor válido'); return; }
    DebtsStore.addPayment({
      debtId,
      amount,
      date: node.querySelector('#f-date').value,
      description: node.querySelector('#f-desc').value
    });
    ctx.toast('Pago registrado');
    ctx.router.go('debts');
  });

  return node;
}

export default {
  id: 'debts',
  nav: { label: 'Deudas', icon: 'credit-card', order: 6 },
  quickActions: [
    { id: 'new-debt', label: 'Nueva deuda o tarjeta', icon: 'credit-card', iconClass: 'expense', formId: 'debt' }
  ],
  render(ctx, params){
    if(params?.form === 'debt') return renderDebtForm(ctx);
    if(params?.form === 'payment') return renderPaymentForm(ctx, params.debtId);
    return renderList(ctx);
  }
};
