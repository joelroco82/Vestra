/**
 * modules/goals/goals.module.js
 */
import { el } from '../../core/dom.js';
import { todayStr } from '../../core/format.js';
import { GoalsStore } from './goals.store.js';
import { goalsListView, goalFormView, contributionFormView } from './goals.view.js';

function renderList(ctx){
  const node = el(goalsListView(GoalsStore.all()));

  node.querySelector('#new-goal-btn')?.addEventListener('click', () => {
    ctx.router.go('goals', { form: 'goal' });
  });

  node.querySelectorAll('.goal-contribute-btn').forEach(btn => {
    btn.addEventListener('click', () => {
      ctx.router.go('goals', { form: 'contribution', goalId: btn.dataset.id });
    });
  });

  node.querySelectorAll('.del-goal').forEach(btn => {
    btn.addEventListener('click', () => {
      if(confirm('¿Eliminar esta meta y su historial de aportes?')){
        GoalsStore.remove(btn.dataset.id);
        ctx.toast('Meta eliminada');
        ctx.router.refresh();
      }
    });
  });

  return node;
}

function renderGoalForm(ctx){
  const node = el(goalFormView());
  node.querySelector('#back-btn').addEventListener('click', () => ctx.router.go('goals'));

  node.querySelector('#save-goal-btn').addEventListener('click', () => {
    const name = node.querySelector('#f-name').value.trim();
    const targetAmount = node.querySelector('#f-target').value;
    if(!name){ ctx.toast('Ponle un nombre a la meta'); return; }
    if(!targetAmount || Number(targetAmount) <= 0){ ctx.toast('Ingresa un monto objetivo válido'); return; }

    GoalsStore.create({
      name,
      type: node.querySelector('#f-type').value,
      targetAmount,
      targetDate: node.querySelector('#f-date').value || null,
      monthlyContribution: node.querySelector('#f-monthly').value || 0,
      accountId: node.querySelector('#f-account').value || null
    });
    ctx.toast('Meta creada');
    ctx.router.go('goals');
  });

  return node;
}

function renderContributionForm(ctx, goalId){
  const goal = GoalsStore.get(goalId);
  if(!goal){ ctx.router.go('goals'); return el('<div></div>'); }

  const node = el(contributionFormView(goal));
  node.querySelector('#back-btn').addEventListener('click', () => ctx.router.go('goals'));
  const dateInput = node.querySelector('#f-date');
  if(dateInput) dateInput.value = todayStr();

  node.querySelector('#save-contribution-btn').addEventListener('click', () => {
    const amount = node.querySelector('#f-amount').value;
    if(!amount || Number(amount) <= 0){ ctx.toast('Ingresa un valor válido'); return; }
    GoalsStore.addContribution({
      goalId,
      amount,
      date: node.querySelector('#f-date').value,
      description: node.querySelector('#f-desc').value
    });
    ctx.toast('Aporte registrado');
    ctx.router.go('goals');
  });

  return node;
}

export default {
  id: 'goals',
  nav: { label: 'Metas', icon: 'target', order: 5 },
  quickActions: [
    { id: 'new-goal', label: 'Nueva meta de ahorro', icon: 'target', iconClass: '', formId: 'goal' }
  ],
  render(ctx, params){
    if(params?.form === 'goal') return renderGoalForm(ctx);
    if(params?.form === 'contribution') return renderContributionForm(ctx, params.goalId);
    return renderList(ctx);
  }
};
