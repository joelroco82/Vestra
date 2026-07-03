/**
 * modules/accounts/accounts.module.js
 * Punto de entrada del módulo. Implementa el contrato que espera el router:
 *   { id, nav, quickActions, render(ctx, params) }
 * Este es el único archivo que otros módulos deberían necesitar conocer
 * ("registrar el módulo de cuentas" = importar este archivo).
 */
import { el } from '../../core/dom.js';
import { AccountsStore } from './accounts.store.js';
import { accountListView, accountFormView } from './accounts.view.js';

function renderList(ctx){
  const node = el(accountListView(AccountsStore.all()));

  node.querySelector('#new-account-btn')?.addEventListener('click', () => {
    ctx.router.go('accounts', { form: true });
  });

  node.querySelectorAll('.del-acc').forEach(btn => {
    btn.addEventListener('click', () => {
      if(confirm('¿Eliminar esta cuenta y sus movimientos asociados?')){
        AccountsStore.remove(btn.dataset.id);
        ctx.toast('Cuenta eliminada');
        ctx.router.refresh();
      }
    });
  });

  return node;
}

function renderForm(ctx){
  const node = el(accountFormView());

  node.querySelector('#back-btn')?.addEventListener('click', () => ctx.router.go('accounts'));

  node.querySelector('#save-account-btn').addEventListener('click', () => {
    const name = node.querySelector('#f-name').value.trim();
    const type = node.querySelector('#f-type').value;
    const balance = node.querySelector('#f-balance').value || 0;
    if(!name){ ctx.toast('Ponle un nombre a la cuenta'); return; }
    AccountsStore.create({ name, type, initialBalance: balance });
    ctx.toast('Cuenta creada');
    ctx.router.go('accounts');
  });

  return node;
}

export default {
  id: 'accounts',
  nav: { label: 'Cuentas', icon: 'wallet', order: 2 },
  quickActions: [
    { id: 'new-account', label: 'Nueva cuenta', icon: 'wallet', iconClass: '', formId: 'form' }
  ],
  render(ctx, params){
    return params?.form ? renderForm(ctx) : renderList(ctx);
  }
};
