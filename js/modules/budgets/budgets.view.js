/**
 * modules/budgets/budgets.view.js
 */
import { formatCOP, monthLabel } from '../../core/format.js';
import { icon } from '../../core/icons.js';
import { EXPENSE_CATEGORIES } from '../transactions/transactions.constants.js';

export function budgetItem(b){
  const cls = b.pct >= 100 ? 'over' : b.pct >= 80 ? 'warn' : '';
  return `
    <div class="budget-item">
      <div class="budget-head"><span>${b.category}</span><span class="money">${formatCOP(b.spent)} / ${formatCOP(b.amount)}</span></div>
      <div class="budget-track"><div class="budget-fill ${cls}" style="width:${b.pct}%"></div></div>
    </div>`;
}

export function budgetView(monthYear, progress){
  const categories = Object.keys(EXPENSE_CATEGORIES);
  return `
    <div>
      <div class="section-title">Presupuesto · ${monthLabel(monthYear)}</div>
      <div class="card">
        ${progress.length ? progress.map(budgetItem).join('') : `<div class="empty"><div class="empty-mark">${icon('pie-chart', 30)}</div>No has definido presupuestos este mes</div>`}
      </div>
      <div class="section-title">Definir / editar presupuesto</div>
      <div class="card">
        <div class="form-group"><label>Categoría</label>
          <select id="b-category">${categories.map(c => `<option value="${c}">${c}</option>`).join('')}</select>
        </div>
        <div class="form-group"><label>Monto mensual (COP)</label><input id="b-amount" type="number" placeholder="Ej: 900000"/></div>
        <button class="btn" id="save-budget-btn">Guardar presupuesto</button>
      </div>
    </div>`;
}
