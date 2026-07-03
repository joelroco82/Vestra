/**
 * modules/dashboard/dashboard.module.js
 * Único módulo que compone datos de otros dominios (cuentas, transacciones,
 * presupuestos) para dar una vista general. Es intencional: un dashboard
 * SIEMPRE agrega — lo importante es que esa agregación esté aislada aquí
 * y no dispersa dentro de los módulos de dominio.
 */
import { el } from '../../core/dom.js';
import { formatCOP, currentMonthKey } from '../../core/format.js';
import { THEME } from '../../core/theme.js';
import { icon } from '../../core/icons.js';
import { AccountsStore } from '../accounts/accounts.store.js';
import { TransactionsStore } from '../transactions/transactions.store.js';
import { BudgetsStore } from '../budgets/budgets.store.js';
import { GoalsStore } from '../goals/goals.store.js';
import { DebtsStore } from '../debts/debts.store.js';
import { accountChip } from '../accounts/accounts.view.js';
import { transactionRow } from '../transactions/transactions.view.js';
import { goalPreviewCard } from '../goals/goals.view.js';
import { debtPreviewCard } from '../debts/debts.view.js';

let charts = {};

function destroyCharts(){
  Object.values(charts).forEach(c => c && c.destroy());
  charts = {};
}

function ringSVG(pct, color){
  const p = pct === null ? 0 : pct;
  const r = 52, c = 2 * Math.PI * r;
  const offset = c - (Math.min(p, 100) / 100) * c;
  return `
    <svg width="130" height="130" viewBox="0 0 130 130">
      <circle cx="65" cy="65" r="${r}" fill="none" stroke="#15304A" stroke-width="12"/>
      <circle cx="65" cy="65" r="${r}" fill="none" stroke="${color}" stroke-width="12"
        stroke-linecap="round" stroke-dasharray="${c}" stroke-dashoffset="${offset}"
        transform="rotate(-90 65 65)" style="transition:stroke-dashoffset .4s ease"/>
    </svg>`;
}

export default {
  id: 'home',
  nav: { label: 'Inicio', icon: 'home', order: 1 },

  render(){
    destroyCharts();
    const monthYear = currentMonthKey();
    const { income, expense } = TransactionsStore.monthTotals(monthYear);
    const total = AccountsStore.totalBalance();

    const progress = BudgetsStore.progressForMonth(monthYear);
    const budgetTotal = progress.reduce((s, b) => s + b.amount, 0);
    const spentTotal = progress.reduce((s, b) => s + b.spent, 0);
    const pct = budgetTotal > 0 ? Math.min(100, Math.round(spentTotal / budgetTotal * 100)) : null;
    const ringColor = pct === null ? THEME.mint : pct >= 100 ? THEME.coral : pct >= 80 ? THEME.amber : THEME.mint;

    const accounts = AccountsStore.all();
    const recent = TransactionsStore.all().slice(0, 5);
    const catEntries = Object.entries(TransactionsStore.expenseByCategory(monthYear)).sort((a, b) => b[1] - a[1]);
    const topGoals = GoalsStore.all().slice(0, 2);
    const topDebts = DebtsStore.all().slice(0, 2);

    const node = el(`
      <div>
        <div class="card ring-wrap">
          ${ringSVG(pct, ringColor)}
          <div class="ring-total money">${formatCOP(total)}</div>
          <div class="ring-label">${pct === null ? 'Saldo total' : `${pct}% del presupuesto usado`}</div>
        </div>

        <div class="section-title">Tus cuentas <span class="muted" style="font-weight:400;font-size:12px;">${accounts.length}</span></div>
        ${accounts.length
          ? `<div class="accounts-scroll">${accounts.map(accountChip).join('')}</div>`
          : `<div class="card empty"><div class="empty-mark">${icon('wallet', 28)}</div>Aún no tienes cuentas.<br><span class="muted">Créala desde el botón +</span></div>`}

        <div class="section-title">Este mes</div>
        <div class="chart-card"><canvas id="chart-flow" height="140"></canvas></div>

        ${topGoals.length ? `<div class="section-title">Tus metas</div>
        ${topGoals.map(goalPreviewCard).join('')}` : ''}

        ${topDebts.length ? `<div class="section-title">Tus deudas</div>
        ${topDebts.map(debtPreviewCard).join('')}` : ''}

        ${catEntries.length ? `<div class="section-title">Gastos por categoría</div>
        <div class="chart-card"><canvas id="chart-cat" height="200"></canvas></div>` : ''}

        <div class="section-title">Movimientos recientes</div>
        <div class="card">
          ${recent.length ? recent.map(transactionRow).join('') : `<div class="empty">Sin movimientos todavía</div>`}
        </div>
      </div>`);

    setTimeout(() => {
      charts.flow = new Chart(node.querySelector('#chart-flow'), {
        type: 'bar',
        data: { labels: ['Ingresos', 'Gastos'], datasets: [{ data: [income, expense], backgroundColor: [THEME.mint, THEME.coral], borderRadius: 8 }] },
        options: {
          plugins: { legend: { display: false } },
          scales: {
            y: { ticks: { color: THEME.textSoft, callback: v => formatCOP(v) }, grid: { color: THEME.border } },
            x: { ticks: { color: THEME.textSoft }, grid: { display: false } }
          }
        }
      });
      if(catEntries.length){
        charts.cat = new Chart(node.querySelector('#chart-cat'), {
          type: 'doughnut',
          data: {
            labels: catEntries.map(e => e[0]),
            datasets: [{ data: catEntries.map(e => e[1]), backgroundColor: THEME.chartPalette, borderColor: THEME.bgElevated, borderWidth: 2 }]
          },
          options: { plugins: { legend: { position: 'bottom', labels: { color: THEME.textSoft, boxWidth: 10, font: { size: 11 } } } } }
        });
      }
    }, 0);

    return node;
  }
};
