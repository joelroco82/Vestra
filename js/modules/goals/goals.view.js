/**
 * modules/goals/goals.view.js
 */
import { formatCOP } from '../../core/format.js';
import { icon } from '../../core/icons.js';
import { AccountsStore } from '../accounts/accounts.store.js';
import { GOAL_TYPES } from './goals.constants.js';
import { GoalsStore } from './goals.store.js';

export function goalPreviewCard(goal){
  const { pct, monthsLeft } = GoalsStore.progress(goal);
  const iconName = GOAL_TYPES[goal.type]?.icon || 'target';
  return `
    <div class="card goal-card">
      <div class="goal-head">
        <div class="row-icon">${icon(iconName, 18)}</div>
        <div class="goal-info">
          <div class="goal-name">${goal.name}</div>
          <div class="goal-sub money">${formatCOP(goal.savedAmount)} de ${formatCOP(goal.targetAmount)}</div>
        </div>
        <div class="goal-pct">${pct}%</div>
      </div>
      <div class="budget-track"><div class="budget-fill" style="width:${pct}%"></div></div>
      ${monthsLeft !== null ? `<div class="goal-meta">~${monthsLeft} ${monthsLeft === 1 ? 'mes restante' : 'meses restantes'}</div>` : ''}
    </div>`;
}

export function goalCard(goal){
  const { pct, monthsLeft } = GoalsStore.progress(goal);
  const iconName = GOAL_TYPES[goal.type]?.icon || 'target';
  const metaParts = [];
  if(goal.targetDate) metaParts.push(`Meta: ${goal.targetDate}`);
  if(monthsLeft !== null) metaParts.push(`~${monthsLeft} ${monthsLeft === 1 ? 'mes restante' : 'meses restantes'}`);

  return `
    <div class="card goal-card">
      <div class="goal-head">
        <div class="row-icon">${icon(iconName, 18)}</div>
        <div class="goal-info">
          <div class="goal-name">${goal.name}</div>
          <div class="goal-sub money">${formatCOP(goal.savedAmount)} de ${formatCOP(goal.targetAmount)}</div>
        </div>
        <div class="goal-pct">${pct}%</div>
      </div>
      <div class="budget-track"><div class="budget-fill" style="width:${pct}%"></div></div>
      ${metaParts.length ? `<div class="goal-meta">${metaParts.join(' · ')}</div>` : ''}
      <div class="goal-actions">
        <button class="btn secondary goal-contribute-btn" data-id="${goal.id}">+ Aportar</button>
        <button class="icon-btn del-goal" data-id="${goal.id}" style="color:var(--coral);">${icon('x', 15)}</button>
      </div>
    </div>`;
}

export function goalsListView(goals){
  return `
    <div>
      <div class="section-title">Metas y ahorros</div>
      ${goals.length
        ? goals.map(goalCard).join('')
        : `<div class="card empty"><div class="empty-mark">${icon('target', 30)}</div>Aún no tienes metas de ahorro</div>`}
      <div style="margin-top:16px;">
        <button class="btn" id="new-goal-btn">+ Nueva meta</button>
      </div>
    </div>`;
}

export function goalFormView(){
  // <option> es texto plano nativo del navegador: no puede mostrar íconos SVG.
  const typeOptions = Object.entries(GOAL_TYPES).map(([k, v]) => `<option value="${k}">${v.label}</option>`).join('');
  const accounts = AccountsStore.all();
  const accountOptions = `<option value="">Ninguna (llevar el ahorro manualmente)</option>` +
    accounts.map(a => `<option value="${a.id}">${a.name}</option>`).join('');

  return `
    <div>
      <div class="header-back"><button id="back-btn">${icon('arrow-left', 18)}</button><h2>Nueva meta</h2></div>
      <div class="card">
        <div class="form-group"><label>Nombre</label><input id="f-name" placeholder="Ej: Vacaciones, Carro nuevo..."/></div>
        <div class="form-group"><label>Tipo</label><select id="f-type">${typeOptions}</select></div>
        <div class="form-group"><label>Monto objetivo (COP)</label><input id="f-target" type="number" placeholder="Ej: 5000000"/></div>
        <div class="form-group"><label>Fecha objetivo (opcional)</label><input id="f-date" type="date"/></div>
        <div class="form-group"><label>Aporte mensual planeado (opcional)</label><input id="f-monthly" type="number" placeholder="Ej: 300000"/></div>
        <div class="form-group"><label>Cuenta de la que saldrán los aportes (opcional)</label><select id="f-account">${accountOptions}</select></div>
        <button class="btn" id="save-goal-btn">Guardar meta</button>
      </div>
    </div>`;
}

export function contributionFormView(goal){
  const accountNote = goal.accountId
    ? `Se descontará automáticamente de la cuenta vinculada a esta meta.`
    : `Esta meta no está vinculada a una cuenta, el aporte solo se sumará al ahorro.`;
  return `
    <div>
      <div class="header-back"><button id="back-btn">${icon('arrow-left', 18)}</button><h2>Aportar a "${goal.name}"</h2></div>
      <div class="card">
        <div class="form-group"><label>Fecha</label><input id="f-date" type="date"/></div>
        <div class="form-group"><label>Valor (COP)</label><input id="f-amount" type="number" placeholder="0"/></div>
        <div class="form-group"><label>Descripción (opcional)</label><input id="f-desc" placeholder="Nota..."/></div>
        <p class="muted" style="font-size:12px;margin:0 0 14px;">${accountNote}</p>
        <button class="btn" id="save-contribution-btn">Guardar aporte</button>
      </div>
    </div>`;
}
