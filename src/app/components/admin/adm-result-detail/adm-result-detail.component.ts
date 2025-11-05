import { Component, Inject } from '@angular/core';
import { MatDialogRef, MAT_DIALOG_DATA } from '@angular/material/dialog';
import { ResultadoSalud } from '../../../models/resultadosalud.model';

@Component({
  selector: 'app-adm-result-detail',
  templateUrl: './adm-result-detail.component.html',
  styleUrls: ['./adm-result-detail.component.css']
})
export class AdmResultDetailComponent {

  constructor(
    public dialogRef: MatDialogRef<AdmResultDetailComponent>,
    @Inject(MAT_DIALOG_DATA) public data: ResultadoSalud
  ) {}

  cerrar() {
    this.dialogRef.close();
  }

  formatearFecha(fecha?: string) {
    if (!fecha) return 'Sin fecha';
    const d = new Date(fecha);
    if (isNaN(d.getTime())) return fecha;
    return d.toLocaleString('es-ES', { 
      day: '2-digit', 
      month: 'short', 
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    });
  }

  nombreCompleto(): string {
    const u: any = this.data?.usuario;
    if (!u) return 'Usuario Desconocido';
    
    // Si es un usuario completo
    if (u.nombres || u.apellidos) {
      const partes: string[] = [];
      if (u.nombres) partes.push(u.nombres);
      if (u.apellidos) partes.push(u.apellidos);
      const completo = partes.join(' ').trim();
      return completo || `Usuario #${u.id || 'N/A'}`;
    }
    
    // Si solo tenemos el ID
    return `Usuario #${u.id || 'N/A'}`;
  }

  obtenerEmail(): string {
    const u: any = this.data?.usuario;
    if (!u) return 'Email no disponible';
    
    // Si es un usuario completo con email
    if (u.email && u.email.toString().trim().length > 0) {
      return u.email.toString();
    }
    
    // Si solo tenemos el ID
    return `ID: ${u.id || 'N/A'}`;
  }

  obtenerEstadoIMC(): { estado: string, clase: string } {
    const imc = this.data?.imc || 0;
    if (imc < 18.5) return { estado: 'Bajo peso', clase: 'bajo' };
    if (imc >= 18.5 && imc < 25) return { estado: 'Normal', clase: 'normal' };
    if (imc >= 25 && imc < 30) return { estado: 'Sobrepeso', clase: 'sobrepeso' };
    return { estado: 'Obesidad', clase: 'obesidad' };
  }

  descargar() {
    try {
      const contenido = JSON.stringify(this.data, null, 2);
      const blob = new Blob([contenido], { type: 'application/json;charset=utf-8' });
      const url = window.URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `resultado_${this.data.id || 'sin-id'}.json`;
      document.body.appendChild(a);
      a.click();
      a.remove();
      window.URL.revokeObjectURL(url);
    } catch (err) {
      console.error('Error descargando:', err);
    }
  }

  // Copiar JSON al portapapeles
  async copiarJSON() {
    try {
      const json = JSON.stringify(this.data, null, 2);
      if (navigator.clipboard && navigator.clipboard.writeText) {
        await navigator.clipboard.writeText(json);
        // feedback mínimo: console (la UI puede mostrar un snackbar)
        console.log('Resultado copiado al portapapeles');
      } else {
        // Fallback: crear textarea y copiar
        const ta = document.createElement('textarea');
        ta.value = json;
        document.body.appendChild(ta);
        ta.select();
        document.execCommand('copy');
        ta.remove();
        console.log('Resultado copiado (fallback)');
      }
    } catch (err) {
      console.error('No se pudo copiar al portapapeles:', err);
    }
  }

  // Imprimir la sección del modal
  imprimir() {
    try {
      const contenido = document.querySelector('.modal-content');
      if (!contenido) return;
      const ventana = window.open('', '_blank', 'width=800,height=600');
      if (!ventana) return;
      ventana.document.write('<html><head><title>Reporte Salud</title>');
      ventana.document.write('<link rel="stylesheet" href="/styles.css">');
      ventana.document.write('</head><body>');
      ventana.document.write(contenido.innerHTML);
      ventana.document.write('</body></html>');
      ventana.document.close();
      ventana.focus();
      setTimeout(() => ventana.print(), 300);
    } catch (err) {
      console.error('Error imprimiendo:', err);
    }
  }

  // Métodos auxiliares para obtener datos del usuario
  obtenerNombres(): string {
    const u: any = this.data?.usuario;
    return u?.nombres || '';
  }

  obtenerApellidos(): string {
    const u: any = this.data?.usuario;
    return u?.apellidos || '';
  }

  obtenerEmailUsuario(): string {
    const u: any = this.data?.usuario;
    return u?.email || '';
  }

  obtenerFechaNacimiento(): string {
    const u: any = this.data?.usuario;
    return u?.fechaNacimiento || '';
  }

  obtenerPeso(): number | null {
    const u: any = this.data?.usuario;
    return u?.peso !== undefined && u?.peso !== null ? u.peso : null;
  }

  obtenerAltura(): number | null {
    const u: any = this.data?.usuario;
    return u?.altura !== undefined && u?.altura !== null ? u.altura : null;
  }

  obtenerSexo(): string {
    const u: any = this.data?.usuario;
    return u?.sexo || '';
  }

  obtenerActividad(): string {
    const u: any = this.data?.usuario;
    return u?.actividad || '';
  }

  obtenerIdUsuario(): string {
    const u: any = this.data?.usuario;
    return u?.id?.toString() || 'N/A';
  }
}
