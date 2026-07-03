/**
 * modules/accounts/accounts.view.js
 * Funciones puras que devuelven HTML. No tocan el DOM ni el store:
 * reciben datos y regresan una plantilla, lo que las hace fáciles
 * de probar y de reutilizar (ej: el dashboard también las usa).
 */
import { formatCOP } from '../../core/format.js';
import { icon } from '../../core/icons.js';
import { ACCOUNT_TYPES } from './accounts.constants.js';

export function accountChip(account){
  const type = ACCOUNT_TYPES[account.type];
  const color = type?.color || '#00C896';
  return `
    <div class="account-chip">
      <div class="acc-name"><span style="color:${color};display:inline-flex;vertical-align:middle;">${icon(type?.icon || 'wallet', 14)}</span> ${account.name}</div>
      <div class="acc-balance money">${formatCOP(account.balance)}</div>
    </div>`;
}

export function accountListRow(account){
  const type = ACCOUNT_TYPES[account.type];
  const color = type?.color || '#00C896';
  return `
    <div class="list-row">
      <div class="row-icon" style="background:${color}26;color:${color};">${icon(type?.icon || 'wallet', 18)}</div>
      <div class="row-main">
        <div class="row-title">${account.name}</div>
        <div class="row-sub">${type?.label || ''}</div>
      </div>
      <div class="row-amount money">${formatCOP(account.balance)}</div>
      <button class="icon-btn del-acc" data-id="${account.id}" style="color:var(--coral);margin-left:6px;">${icon('x', 15)}</button>
    </div>`;
}

export function accountListView(accounts){
  return `
    <div>
      <div class="section-title">Cuentas</div>
      <div class="card">
        ${accounts.length
          ? accounts.map(accountListRow).join('')
          : `<div class="empty"><div class="empty-mark">${icon('wallet', 30)}</div>No tienes cuentas creadas</div>`}
      </div>
      <div style="margin-top:16px;">
        <button class="btn" id="new-account-btn">+ Nueva cuenta</button>
      </div>
    </div>`;
}

export function accountFormView(){
  // <option> es texto plano nativo del navegador: no puede mostrar íconos SVG,
  // así que aquí solo va la etiqueta.
  const options = Object.entries(ACCOUNT_TYPES)
    .map(([key, v]) => `<option value="${key}">${v.label}</option>`)
    .join('');
  return `
    <div>
      <div class="header-back"><button id="back-btn">${icon('arrow-left', 18)}</button><h2>Nueva cuenta</h2></div>
      <div class="card">
        <div class="form-group"><label>Nombre</label><input id="f-name" placeholder="Ej: Nequi, Bancolombia..."/></div>
        <div class="form-group"><label>Tipo de cuenta</label><select id="f-type">${options}</select></div>
        <div class="form-group"><label>Saldo inicial (COP)</label><input id="f-balance" type="number" placeholder="0"/></div>
        <button class="btn" id="save-account-btn">Guardar cuenta</button>
      </div>
    </div>`;
}
