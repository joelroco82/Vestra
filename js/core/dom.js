/**
 * core/dom.js
 * Helper mínimo para construir nodos DOM a partir de una plantilla HTML.
 */
export function el(html){
  const wrapper = document.createElement('div');
  wrapper.innerHTML = html.trim();
  return wrapper.firstElementChild;
}
