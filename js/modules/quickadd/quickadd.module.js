/**
 * modules/quickadd/quickadd.module.js
 * No conoce cuentas, transacciones ni presupuestos: solo lee las
 * quickActions que cada módulo publicó en el registro y las muestra.
 * Agregar un módulo nuevo con quickActions hace que aparezca aquí
 * automáticamente, sin editar este archivo.
 */
import { el } from '../../core/dom.js';
import { icon } from '../../core/icons.js';
import { getQuickActions } from '../../core/registry.js';

export default {
  id: 'quickadd',
  render(ctx){
    const actions = getQuickActions();
    const node = el(`
      <div>
        <div class="section-title">¿Qué quieres registrar?</div>
        <div class="add-menu">
          ${actions.map(a => `
            <button data-module="${a.moduleId}" data-form="${a.formId}">
              <div class="row-icon ${a.iconClass || ''}">${icon(a.icon, 18)}</div> ${a.label}
            </button>`).join('')}
        </div>
      </div>`);

    node.querySelectorAll('button[data-module]').forEach(btn => {
      btn.addEventListener('click', () => {
        ctx.router.go(btn.dataset.module, { form: btn.dataset.form });
      });
    });

    return node;
  }
};
