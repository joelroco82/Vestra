/**
 * core/router.js
 * Monta el módulo activo dentro de #view y construye la barra inferior
 * a partir de los módulos registrados. El router no sabe nada de
 * "cuentas" o "presupuesto" — solo conoce el contrato de módulo:
 *   { id, nav?, quickActions?, render(ctx, params), onEnter?(ctx, params), onLeave?(ctx) }
 */
import { getModule, getNavModules } from './registry.js';
import { icon } from './icons.js';

export function createRouter({ viewEl, bottomNavEl, ctx }){
  let current = null;
  let currentParams = null;

  function setActive(id){
    [...bottomNavEl.querySelectorAll('.nav-btn')].forEach(btn => {
      btn.classList.toggle('active', btn.dataset.view === id);
    });
  }

  function renderNav(){
    bottomNavEl.innerHTML = '';
    const navModules = getNavModules();
    const midpoint = Math.ceil(navModules.length / 2);

    const makeButton = (mod) => {
      const btn = document.createElement('button');
      btn.className = 'nav-btn';
      btn.dataset.view = mod.id;
      btn.innerHTML = `<span class="nav-ico">${icon(mod.nav.icon, 19)}</span><span>${mod.nav.label}</span>`;
      btn.addEventListener('click', () => go(mod.id));
      return btn;
    };

    navModules.slice(0, midpoint).forEach(m => bottomNavEl.appendChild(makeButton(m)));

    const fab = document.createElement('button');
    fab.className = 'nav-btn nav-fab';
    fab.innerHTML = `<span class="nav-ico">${icon('plus', 24)}</span>`;
    fab.addEventListener('click', () => go('quickadd'));
    bottomNavEl.appendChild(fab);

    navModules.slice(midpoint).forEach(m => bottomNavEl.appendChild(makeButton(m)));
  }

  function go(id, params = null){
    const mod = getModule(id);
    if(!mod){ console.error(`[router] Módulo no encontrado: "${id}"`); return; }

    if(current && typeof current.onLeave === 'function') current.onLeave(ctx);

    current = mod;
    currentParams = params;
    setActive(mod.nav ? id : (current?.parentNav || id));

    viewEl.innerHTML = '';
    const node = mod.render(ctx, params);
    if(node) viewEl.appendChild(node);
    if(typeof mod.onEnter === 'function') mod.onEnter(ctx, params);
    window.scrollTo(0, 0);
  }

  function refresh(){
    if(current) go(current.id, currentParams);
  }

  return { go, refresh, renderNav };
}
