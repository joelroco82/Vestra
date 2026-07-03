/**
 * modules/transactions/transactions.view.js
 */
import { formatCOP } from '../../core/format.js';
import { icon } from '../../core/icons.js';
import { AccountsStore } from '../accounts/accounts.store.js';
import { INCOME_CATEGORIES, EXPENSE_CATEGORIES, CATEGORY_ICONS } from './transactions.constants.js';

export function transactionRow(t){
  const account = AccountsStore.get(t.accountId);

  if(t.type === 'income'){
    return `
      <div class="list-row">
        <div class="row-icon">${icon(CATEGORY_ICONS[t.category] || 'arrow-down-left', 18)}</div>
        <div class="row-main"><div class="row-title">${t.category}</div><div class="row-sub">${account ? account.name : ''} · ${t.date}</div></div>
        <div class="row-amount pos money">+${formatCOP(t.amount)}</div>
      </div>`;
  }

  if(t.type === 'expense'){
    return `
      <div class="list-row">
        <div class="row-icon expense">${icon(CATEGORY_ICONS[t.subcategory] || CATEGORY_ICONS[t.category] || 'arrow-up-right', 18)}</div>
        <div class="row-main"><div class="row-title">${t.subcategory || t.category}</div><div class="row-sub">${account ? account.name : ''} · ${t.date}</div></div>
        <div class="row-amount neg money">-${formatCOP(t.amount)}</div>
      </div>`;
  }

  const toAccount = AccountsStore.get(t.toAccountId);
  return `
    <div class="list-row">
      <div class="row-icon transfer">${icon('arrow-left-right', 18)}</div>
      <div class="row-main"><div class="row-title">Transferencia</div><div class="row-sub">${account ? account.name : '?'} → ${toAccount ? toAccount.name : '?'} · ${t.date}</div></div>
      <div class="row-amount money">${formatCOP(t.amount)}</div>
    </div>`;
}

export function movementsListView(transactions){
  return `
    <div>
      <div class="section-title">Movimientos</div>
      <div class="card">
        ${transactions.length
          ? transactions.map(t => `<div class="tx-wrap" data-id="${t.id}">${transactionRow(t)}</div>`).join('')
          : `<div class="empty"><div class="empty-mark">${icon('arrow-left-right', 30)}</div>Aún no hay movimientos</div>`}
      </div>
      ${transactions.length ? `<p class="muted" style="font-size:12px;text-align:center;margin-top:10px;">Mantén presionado un movimiento para eliminarlo</p>` : ''}
    </div>`;
}

function noAccountsPrompt(message){
  return `
    <div>
      <div class="header-back"><button id="back-btn">${icon('arrow-left', 18)}</button><h2>Falta una cuenta</h2></div>
      <div class="card empty">
        <div class="empty-mark">${icon('wallet', 30)}</div>
        ${message || 'Primero crea una cuenta para poder registrar movimientos.'}
      </div>
      <button class="btn" id="goto-new-account" style="margin-top:14px;">+ Crear cuenta</button>
    </div>`;
}

export function incomeFormView(){
  const accounts = AccountsStore.all();
  if(!accounts.length) return noAccountsPrompt();
  return `
    <div>
      <div class="header-back"><button id="back-btn">${icon('arrow-left', 18)}</button><h2>Nuevo ingreso</h2></div>
      <div class="card">
        <div class="form-group"><label>Fecha</label><input id="f-date" type="date"/></div>
        <div class="form-group"><label>Valor (COP)</label><input id="f-amount" type="number" placeholder="0"/></div>
        <div class="form-group"><label>Categoría</label><select id="f-category">${INCOME_CATEGORIES.map(c => `<option>${c}</option>`).join('')}</select></div>
        <div class="form-group"><label>Cuenta destino</label><select id="f-account">${accounts.map(a => `<option value="${a.id}">${a.name}</option>`).join('')}</select></div>
        <div class="form-group"><label>Descripción (opcional)</label><input id="f-desc" placeholder="Nota..."/></div>
        <button class="btn" id="save-income-btn">Guardar ingreso</button>
      </div>
    </div>`;
}

export function expenseFormView(){
  const accounts = AccountsStore.all();
  if(!accounts.length) return noAccountsPrompt();
  const catOptions = Object.keys(EXPENSE_CATEGORIES).map(c => `<option>${c}</option>`).join('');
  return `
    <div>
      <div class="header-back"><button id="back-btn">${icon('arrow-left', 18)}</button><h2>Nuevo gasto</h2></div>
      <div class="card">
        <div class="form-group"><label>Fecha</label><input id="f-date" type="date"/></div>
        <div class="form-group"><label>Valor (COP)</label><input id="f-amount" type="number" placeholder="0"/></div>
        <div class="form-group"><label>Categoría</label><select id="f-category">${catOptions}</select></div>
        <div class="form-group"><label>Subcategoría</label><select id="f-subcategory"></select></div>
        <div class="form-group"><label>Cuenta origen</label><select id="f-account">${accounts.map(a => `<option value="${a.id}">${a.name}</option>`).join('')}</select></div>
        <div class="form-group"><label>Descripción (opcional)</label><input id="f-desc" placeholder="Nota..."/></div>
        <button class="btn" id="save-expense-btn">Guardar gasto</button>
      </div>
    </div>`;
}

export function transferFormView(){
  const accounts = AccountsStore.all();
  if(accounts.length < 2) return noAccountsPrompt('Necesitas al menos 2 cuentas para transferir.');
  return `
    <div>
      <div class="header-back"><button id="back-btn">${icon('arrow-left', 18)}</button><h2>Transferencia</h2></div>
      <div class="card">
        <div class="form-group"><label>Fecha</label><input id="f-date" type="date"/></div>
        <div class="form-group"><label>Valor (COP)</label><input id="f-amount" type="number" placeholder="0"/></div>
        <div class="form-group"><label>Desde</label><select id="f-from">${accounts.map(a => `<option value="${a.id}">${a.name}</option>`).join('')}</select></div>
        <div class="form-group"><label>Hacia</label><select id="f-to">${accounts.map(a => `<option value="${a.id}">${a.name}</option>`).join('')}</select></div>
        <div class="form-group"><label>Descripción (opcional)</label><input id="f-desc" placeholder="Nota..."/></div>
        <button class="btn" id="save-transfer-btn">Guardar transferencia</button>
      </div>
    </div>`;
}
