/**
 * modules/backup/backup.module.js
 * No importa nada de los módulos de dominio (cuentas, metas, etc.):
 * usa exportAllData/importAllData de core/db.js, que ya capturan
 * cualquier dato guardado con createKV/createCollection, incluyendo
 * lo que agreguen módulos futuros sin tocar este archivo.
 */
import { el } from '../../core/dom.js';
import { todayStr } from '../../core/format.js';
import { exportAllData, importAllData } from '../../core/db.js';
import { backupView } from './backup.view.js';

function downloadBackup(ctx){
  const data = exportAllData();
  const payload = {
    app: 'VESTRA',
    exportedAt: new Date().toISOString(),
    version: 1,
    data
  };
  const blob = new Blob([JSON.stringify(payload, null, 2)], { type: 'application/json' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = `vestra-backup-${todayStr()}.json`;
  document.body.appendChild(a);
  a.click();
  a.remove();
  URL.revokeObjectURL(url);
  ctx.toast('Copia de seguridad descargada');
}

function handleImportFile(file, ctx){
  const reader = new FileReader();
  reader.onload = () => {
    let payload;
    try{
      payload = JSON.parse(reader.result);
    }catch(e){
      ctx.toast('El archivo no es un respaldo válido');
      return;
    }
    const data = payload?.data && typeof payload.data === 'object' ? payload.data : payload;
    if(!data || typeof data !== 'object'){
      ctx.toast('El archivo no es un respaldo válido');
      return;
    }
    const confirmed = confirm(
      'Esto reemplazará las cuentas, movimientos, presupuestos y metas actuales de este dispositivo con los del archivo. ¿Continuar?'
    );
    if(!confirmed) return;
    try{
      importAllData(data);
      ctx.toast('Datos restaurados');
      setTimeout(() => window.location.reload(), 600);
    }catch(e){
      ctx.toast('No se pudo restaurar el archivo');
    }
  };
  reader.onerror = () => ctx.toast('No se pudo leer el archivo');
  reader.readAsText(file);
}

export default {
  id: 'backup',
  render(ctx){
    const node = el(backupView());

    node.querySelector('#back-btn').addEventListener('click', () => ctx.router.go('home'));
    node.querySelector('#export-btn').addEventListener('click', () => downloadBackup(ctx));

    const fileInput = node.querySelector('#import-file');
    node.querySelector('#import-btn').addEventListener('click', () => fileInput.click());
    fileInput.addEventListener('change', () => {
      const file = fileInput.files?.[0];
      if(file) handleImportFile(file, ctx);
      fileInput.value = '';
    });

    return node;
  }
};
