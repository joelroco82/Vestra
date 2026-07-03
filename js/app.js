/**
 * app.js — Punto de entrada.
 * Este es el ÚNICO archivo que conoce la lista completa de módulos.
 * Para agregar un módulo nuevo en el futuro (metas, deudas, suscripciones...):
 *   1. crear su carpeta en modules/<nombre>/ siguiendo el mismo patrón
 *      (constants.js, store.js, view.js, <nombre>.module.js)
 *   2. importarlo y agregarlo al arreglo `modules` de abajo
 * Nada más necesita cambiar.
 */
import { registerModule } from './core/registry.js';
import { createRouter } from './core/router.js';
import { showToast } from './core/toast.js';
import { el } from './core/dom.js';
import { applyChartTheme } from './core/theme.js';
import { icon } from './core/icons.js';
import { mountLock, lockAgain } from './modules/security/security.module.js';

import dashboardModule from './modules/dashboard/dashboard.module.js';
import accountsModule from './modules/accounts/accounts.module.js';
import transactionsModule from './modules/transactions/transactions.module.js';
import budgetsModule from './modules/budgets/budgets.module.js';
import goalsModule from './modules/goals/goals.module.js';
import debtsModule from './modules/debts/debts.module.js';
import backupModule from './modules/backup/backup.module.js';
import quickaddModule from './modules/quickadd/quickadd.module.js';

const modules = [dashboardModule, accountsModule, transactionsModule, budgetsModule, goalsModule, debtsModule, backupModule, quickaddModule];
modules.forEach(registerModule);

document.addEventListener('DOMContentLoaded', () => {
  const ctx = { toast: showToast, el };

  const router = createRouter({
    viewEl: document.getElementById('view'),
    bottomNavEl: document.getElementById('bottomnav'),
    ctx
  });
  ctx.router = router;

  router.renderNav();
  applyChartTheme();
  mountLock(() => router.go('home'));

  document.getElementById('settings-btn').innerHTML = icon('settings', 17);
  document.getElementById('settings-btn').addEventListener('click', () => router.go('backup'));

  document.getElementById('lock-btn').innerHTML = icon('lock', 17);
  document.getElementById('lock-btn').addEventListener('click', lockAgain);

  if('serviceWorker' in navigator){
    window.addEventListener('load', () => {
      navigator.serviceWorker.register('service-worker.js').catch(() => {});
    });
  }
});
