/**
 * modules/budgets/budgets.module.js
 */
import { el } from '../../core/dom.js';
import { currentMonthKey } from '../../core/format.js';
import { BudgetsStore } from './budgets.store.js';
import { budgetView } from './budgets.view.js';

export default {
  id: 'budget',
  nav: { label: 'Presup.', icon: 'pie-chart', order: 4 },
  render(ctx){
    const monthYear = currentMonthKey();
    const node = el(budgetView(monthYear, BudgetsStore.progressForMonth(monthYear)));

    node.querySelector('#save-budget-btn').addEventListener('click', () => {
      const category = node.querySelector('#b-category').value;
      const amount = node.querySelector('#b-amount').value;
      if(!amount || Number(amount) <= 0){ ctx.toast('Ingresa un monto válido'); return; }
      BudgetsStore.set({ category, monthYear, amount });
      ctx.toast('Presupuesto guardado');
      ctx.router.refresh();
    });

    return node;
  }
};
