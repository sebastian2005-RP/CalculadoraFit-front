import { Component, Inject } from '@angular/core';
import { MatDialogRef, MAT_DIALOG_DATA } from '@angular/material/dialog';
import { ResultadoSalud } from '../../../models/resultadosalud.model';

@Component({
  selector: 'app-adm-result-detail',
  templateUrl: './adm-result-detail.component.html',
  styleUrls: ['./adm-result-detail.component.css']
})
export class AdmResultDetailComponent {
  data: ResultadoSalud;

  constructor(
    public dialogRef: MatDialogRef<AdmResultDetailComponent>,
    @Inject(MAT_DIALOG_DATA) private injectedData: ResultadoSalud
  ) {
    this.data = injectedData;
  }

  cerrar() {
    this.dialogRef.close();
  }

  formatearFecha(fecha?: string) {
    if (!fecha) return '';
    const d = new Date(fecha);
    if (isNaN(d.getTime())) return fecha;
    return d.toLocaleDateString('es-ES', { day: '2-digit', month: 'short', year: 'numeric' });
  }

  nombreCompleto(): string {
    const u: any = (this.data && (this.data as any).usuario) || null;
    if (!u) return `Usuario #${(this.data as any)?.usuario?.id || 'N/A'}`;
    const parts: string[] = [];
    if (u.nombres) parts.push(u.nombres);
    if (u.apellidos) parts.push(u.apellidos);
    const full = parts.join(' ').trim();
    return full || `Usuario #${u.id || 'N/A'}`;
  }

  obtenerEmail(): string {
    const u: any = (this.data && (this.data as any).usuario) || null;
    if (!u) return 'ID: N/A';
    if (u.email && u.email.toString().trim().length > 0) return u.email.toString();
    return 'ID: ' + (u.id || 'N/A');
  }

}
