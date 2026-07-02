/**
 * core/toast.js
 * Notificación breve reutilizable por cualquier módulo.
 */
let hideTimer;

export function showToast(message){
  const node = document.getElementById('toast');
  if(!node) return;
  node.textContent = message;
  node.classList.add('show');
  clearTimeout(hideTimer);
  hideTimer = setTimeout(() => node.classList.remove('show'), 2200);
}
