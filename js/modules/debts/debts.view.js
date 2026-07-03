/**
 * modules/debts/debts.view.js
 */
import { formatCOP } from '../../core/format.js';
import { icon } from '../../core/icons.js';
import { AccountsStore } from '../accounts/accounts.store.js';
import { DEBT_TYPES } from './debts.constants.js';
import { DebtsStore } from './debts.store.js';

export function debtPreviewCard(debt){
  const { pct } = DebtsStore.progress(debt);
  const type = DEBT_TYPES[debt.type];
  const isCard = debt.type === 'credit_card';
  const fillClass = isCard ? (pct >= 90 ? 'over' : pct >= 70 ? 'warn' : '') : '';
  return `
    <div class="card debt-card">
      <div class="goal-head">
        <div class="row-icon" style="background:${type.color}26;color:${type.color};">${icon(type.icon, 18)}</div>
        <div class="goal-info">
          <div class="goal-name">${debt.name}</div>
          <div class="goal-sub money">${formatCOP(debt.balance)} ${isCard ? `de ${formatCOP(debt.originalAmount)} de cupo` : 'de saldo'}</div>
        </div>
        <div class="goal-pct" style="color:${isCard && pct >= 70 ? 'var(--coral)' : 'var(--mint)'};">${pct}%</div>
      </div>
      <div class="budget-track"><div class="budget-fill ${fillClass}" style="width:${pct}%"></div></div>
    </div>`;
}

export function debtCard(debt){
  const { pct } = DebtsStore.progress(debt);
  const type = DEBT_TYPES[debt.type];
  const isCard = debt.type === 'credit_card';
  const fillClass = isCard ? (pct >= 90 ? 'over' : pct >= 70 ? 'warn' : '') : '';
  const metaParts = [];
  if(debt.lender) metaParts.push(debt.lender);
  if(debt.rate) metaParts.push(`${debt.rate}% interés anual`);
  if(debt.payment) metaParts.push(`${isCard ? 'Pago mínimo' : 'Cuota'}: ${formatCOP(debt.payment)}`);
  if(debt.dueDay) metaParts.push(`${isCard ? 'Corte' : 'Pago'} el día ${debt.dueDay}`);

  return `
    <div class="card debt-card">
      <div class="goal-head">
        <div class="row-icon" style="background:${type.color}26;color:${type.color};">${icon(type.icon, 18)}</div>
        <div class="goal-info">
          <div class="goal-name">${debt.name}</div>
          <div class="goal-sub money">${formatCOP(debt.balance)} ${isCard ? `de ${formatCOP(debt.originalAmount)} de cupo` : `de ${formatCOP(debt.originalAmount)} iniciales`}</div>
        </div>
        <div class="goal-pct" style="color:${isCard && pct >= 70 ? 'var(--coral)' : 'var(--mint)'};">${pct}%</div>
      </div>
      <div class="budget-track"><div class="budget-fill ${fillClass}" style="width:${pct}%"></div></div>
      ${metaParts.length ? `<div class="goal-meta">${metaParts.join(' · ')}</div>` : ''}
      <div class="goal-actions">
        <button class="btn secondary debt-pay-btn" data-id="${debt.id}">Registrar pago</button>
        <button class="icon-btn del-debt" data-id="${debt.id}" style="color:var(--coral);">${icon('x', 15)}</button>
      </div>
    </div>`;
}

export function debtsListView(debts){
  const total = debts.reduce((s, d) => s + d.balance, 0);
  return `
    <div>
      <div class="section-title">Deudas y tarjetas</div>
      ${debts.length ? `<div class="card" style="margin-bottom:16px;">
        <div class="row-sub">Deuda total</div>
        <div class="ring-total money" style="font-size:24px;margin-top:2px;">${formatCOP(total)}</div>
      </div>` : ''}
      ${debts.length
        ? debts.map(debtCard).join('')
        : `<div class="card empty"><div class="empty-mark">${icon('credit-card', 30)}</div>No tienes deudas ni tarjetas registradas</div>`}
      <div style="margin-top:16px;">
        <button class="btn" id="new-debt-btn">+ Nueva deuda o tarjeta</button>
      </div>
    </div>`;
}

export function debtFormView(){
  const accounts = AccountsStore.all();
  const accountOptions = `<option value="">Ninguna (llevar el control manualmente)</option>` +
    accounts.map(a => `<option value="${a.id}">${a.name}</option>`).join('');

  return `
    <div>
      <div class="header-back"><button id="back-btn">${icon('arrow-left', 18)}</button><h2>Nueva deuda</h2></div>
      <div class="card">
        <div class="type-toggle" id="debt-type-toggle">
          <button type="button" class="active" data-type="loan">Préstamo</button>
          <button type="button" data-type="credit_card">Tarjeta de crédito</button>
        </div>
        <div class="form-group"><label>Nombre</label><input id="f-name" placeholder="Ej: Crédito hipotecario, Visa Bancolombia..."/></div>
        <div class="form-group"><label>Banco / entidad (opcional)</label><input id="f-lender" placeholder="Ej: Bancolombia"/></div>
        <div class="form-group"><label id="f-original-label">Monto inicial del préstamo (COP)</label><input id="f-original" type="number" placeholder="Ej: 20000000"/></div>
        <div class="form-group"><label id="f-balance-label">Saldo actual que debes (COP)</label><input id="f-balance" type="number" placeholder="Ej: 15000000"/></div>
        <div class="form-group"><label>Tasa de interés anual % (opcional)</label><input id="f-rate" type="number" step="0.1" placeholder="Ej: 18.5"/></div>
        <div class="form-group"><label id="f-payment-label">Cuota mensual (opcional)</label><input id="f-payment" type="number" placeholder="Ej: 450000"/></div>
        <div class="form-group"><label id="f-dueday-label">Día de pago del mes (opcional)</label><input id="f-dueday" type="number" min="1" max="31" placeholder="Ej: 15"/></div>
        <div class="form-group"><label>Cuenta de la que saldrán los pagos (opcional)</label><select id="f-account">${accountOptions}</select></div>
        <button class="btn" id="save-debt-btn">Guardar</button>
      </div>
    </div>`;
}

export function debtPaymentFormView(debt){
  const isCard = debt.type === 'credit_card';
  const accountNote = debt.accountId
    ? 'Se descontará automáticamente de la cuenta vinculada a esta deuda.'
    : 'Esta deuda no está vinculada a una cuenta, el pago solo se reflejará aquí.';
  return `
    <div>
      <div class="header-back"><button id="back-btn">${icon('arrow-left', 18)}</button><h2>Pago a "${debt.name}"</h2></div>
      <div class="card">
        <div class="form-group"><label>Fecha</label><input id="f-date" type="date"/></div>
        <div class="form-group"><label>Valor del pago (COP)</label><input id="f-amount" type="number" placeholder="0"/></div>
        <div class="form-group"><label>Descripción (opcional)</label><input id="f-desc" placeholder="Nota..."/></div>
        <p class="muted" style="font-size:12px;margin:0 0 14px;">${accountNote}</p>
        <button class="btn" id="save-payment-btn">Guardar pago</button>
      </div>
    </div>`;
}
