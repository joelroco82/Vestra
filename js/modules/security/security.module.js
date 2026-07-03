/**
 * modules/security/security.module.js
 * Controla la pantalla de bloqueo (#lock-screen, ya presente en index.html).
 * Este módulo NO se registra en el router: se monta una sola vez al
 * arrancar la app, antes de que el resto de módulos sea visible.
 */
import { SecurityStore } from './security.store.js';

const state = { buffer: '', mode: 'enter', firstPin: null, onUnlock: null };

function renderHead(){
  const title = document.getElementById('lock-title');
  const sub = document.getElementById('lock-sub');
  const tagline = document.getElementById('lock-tagline');
  if(tagline) tagline.classList.toggle('hidden', state.mode === 'enter');
  if(state.mode === 'create'){
    title.textContent = 'Crea tu PIN';
    sub.textContent = '4 dígitos para proteger tus finanzas';
  } else if(state.mode === 'confirm'){
    title.textContent = 'Confirma tu PIN';
    sub.textContent = 'Escríbelo de nuevo';
  } else {
    title.textContent = 'Ingresa tu PIN';
    sub.textContent = 'Tus datos están cifrados en este dispositivo';
  }
}

function renderDots(isError){
  document.querySelectorAll('#pin-dots .dot').forEach((dot, i) => {
    dot.className = 'dot' + (i < state.buffer.length ? (isError ? ' error' : ' filled') : '');
  });
}

function submit(){
  const errorEl = document.getElementById('lock-error');
  errorEl.textContent = '';

  if(state.mode === 'create'){
    state.firstPin = state.buffer;
    state.buffer = '';
    state.mode = 'confirm';
    renderHead(); renderDots();
    return;
  }

  if(state.mode === 'confirm'){
    if(state.buffer === state.firstPin){
      SecurityStore.setPin(state.buffer);
      unlock();
    } else {
      errorEl.textContent = 'No coincide. Intenta de nuevo.';
      renderDots(true);
      setTimeout(() => {
        state.mode = 'create'; state.buffer = ''; state.firstPin = null;
        renderHead(); renderDots();
      }, 700);
    }
    return;
  }

  // mode === 'enter'
  if(state.buffer === SecurityStore.getPin()){
    unlock();
  } else {
    errorEl.textContent = 'PIN incorrecto';
    renderDots(true);
    setTimeout(() => { state.buffer = ''; renderDots(); }, 500);
  }
}

function unlock(){
  document.getElementById('lock-screen').classList.add('hidden');
  document.getElementById('app').classList.remove('hidden');
  state.buffer = '';
  state.mode = SecurityStore.hasPin() ? 'enter' : 'create';
  if(state.onUnlock) state.onUnlock();
}

export function lockAgain(){
  state.buffer = ''; state.mode = 'enter';
  renderHead(); renderDots();
  document.getElementById('app').classList.add('hidden');
  document.getElementById('lock-screen').classList.remove('hidden');
}

export function mountLock(onUnlock){
  state.onUnlock = onUnlock;
  state.mode = SecurityStore.hasPin() ? 'enter' : 'create';
  renderHead();

  document.getElementById('pin-pad').addEventListener('click', (e) => {
    const btn = e.target.closest('button');
    if(!btn) return;
    const key = btn.dataset.k;
    if(key === 'back'){ state.buffer = state.buffer.slice(0, -1); renderDots(); return; }
    if(key === 'reset'){ state.buffer = ''; renderDots(); return; }
    if(state.buffer.length >= 4) return;
    state.buffer += key;
    renderDots();
    if(state.buffer.length === 4) setTimeout(submit, 150);
  });
}
