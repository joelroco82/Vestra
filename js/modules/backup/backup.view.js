/**
 * modules/backup/backup.view.js
 */
import { icon } from '../../core/icons.js';

export function backupView(){
  return `
    <div>
      <div class="header-back"><button id="back-btn">${icon('arrow-left', 18)}</button><h2>Copia de seguridad</h2></div>

      <div class="card">
        <div class="backup-row">
          <div class="row-icon">${icon('download', 18)}</div>
          <div class="row-main">
            <div class="row-title">Exportar tus datos</div>
            <div class="row-sub">Descarga un archivo con todas tus cuentas, movimientos, presupuestos y metas.</div>
          </div>
        </div>
        <button class="btn" id="export-btn" style="margin-top:14px;">Descargar copia de seguridad</button>
      </div>

      <div class="card" style="margin-top:16px;">
        <div class="backup-row">
          <div class="row-icon expense">${icon('upload', 18)}</div>
          <div class="row-main">
            <div class="row-title">Importar datos</div>
            <div class="row-sub">Restaura un archivo de respaldo. Esto reemplaza los datos actuales de este dispositivo.</div>
          </div>
        </div>
        <input type="file" id="import-file" accept="application/json" class="hidden"/>
        <button class="btn secondary" id="import-btn" style="margin-top:14px;">Elegir archivo de respaldo</button>
      </div>

      <p class="muted" style="font-size:12px;margin-top:16px;text-align:center;">
        Tu PIN nunca se incluye en el archivo. Guarda tus copias en un lugar seguro (Drive, correo, etc.).
      </p>
    </div>`;
}
