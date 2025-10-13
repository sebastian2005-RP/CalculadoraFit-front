import { Component, OnInit } from '@angular/core';
import { MatDialog } from '@angular/material/dialog';
import { ResultadosaludService } from '../../../services/resultadosalud.service';
import { ResultadoSalud } from '../../../models/resultadosalud.model';
import { AdmResultDetailComponent } from '../adm-result-detail/adm-result-detail.component';

@Component({
  selector: 'app-adm-result-salud',
  templateUrl: './adm-result-salud.component.html',
  styleUrls: ['./adm-result-salud.component.css']
})
export class AdmResultSaludComponent implements OnInit {

  // Datos
  resultados: ResultadoSalud[] = [];
  resultadosFiltrados: ResultadoSalud[] = [];
  resultadoSeleccionado: ResultadoSalud | null = null; // puede usarse si reintroduces la vista detalle

  // UI / filtros
  terminoBusqueda: string = '';
  filtroEstado: string = '';
  filtroFecha: string = '';
  ordenResultados: string = 'fecha_desc';

  // Paginación simple
  paginaActual: number = 1;
  resultadosPorPagina: number = 6;
  totalPaginas: number = 1;

  cargando: boolean = false;
  error: string | null = null;

  constructor(
    private resultadosService: ResultadosaludService,
    private dialog: MatDialog
  ) { }

  ngOnInit(): void {
    this.listarTodos();
  }

  // Listar todos los resultados desde la API
  listarTodos() {
    this.cargando = true;
    this.error = null;
    this.resultadosService.listarResultados().subscribe({
      next: (res: ResultadoSalud[]) => {
        // Normalizar fechas y almacenar
        this.resultados = res.map(r => ({ ...r }));
        this.aplicarFiltros();
        this.cargando = false;
      },
      error: (err: any) => {
        console.error('Error al listar resultados:', err);
        this.error = 'No se pudieron cargar los resultados. Intenta nuevamente.';
        this.cargando = false;
      }
    });
  }

  // Aplicar filtros y ordenamiento
  aplicarFiltros() {
    let lista = [...this.resultados];

    // Búsqueda por nombre/email/documento
    if (this.terminoBusqueda && this.terminoBusqueda.trim().length > 0) {
      const term = this.terminoBusqueda.toLowerCase().trim();
      lista = lista.filter(r => {
        const u: any = (r as any).usuario || {};
        const nombre = ((u.nombres || '') + ' ' + (u.apellidos || '')).trim();
        const email = (u.email || '').toString();
        const usuarioId = u.id ? u.id.toString() : '';
        const posible = [nombre, email, usuarioId, r.diagnostico || '', r.recomendaciones || ''].join(' ');
        return posible.toLowerCase().includes(term);
      });
    }

    // Filtrar por estado basado en IMC
    if (this.filtroEstado) {
      lista = lista.filter(r => {
        const imc = r.imc || 0;
        if (this.filtroEstado === 'optimal') return imc >= 18.5 && imc < 25;
        if (this.filtroEstado === 'warning') return imc >= 25 && imc < 30;
        if (this.filtroEstado === 'danger') return imc >= 30;
        return true;
      });
    }

    // Filtrar por fecha (today, week, month)
    if (this.filtroFecha) {
      const now = new Date();
      lista = lista.filter(r => {
        if (!r.fechaRegistro) return false;
        const fecha = new Date(r.fechaRegistro as string);
        if (this.filtroFecha === 'today') {
          return fecha.toDateString() === now.toDateString();
        }
        if (this.filtroFecha === 'week') {
          const start = new Date(now);
          start.setDate(now.getDate() - 7);
          return fecha >= start && fecha <= now;
        }
        if (this.filtroFecha === 'month') {
          return fecha.getMonth() === now.getMonth() && fecha.getFullYear() === now.getFullYear();
        }
        return true;
      });
    }

    // Ordenar
    lista.sort((a, b) => {
      if (this.ordenResultados === 'fecha_desc') {
        return (new Date(b.fechaRegistro as string).getTime() || 0) - (new Date(a.fechaRegistro as string).getTime() || 0);
      }
      if (this.ordenResultados === 'fecha_asc') {
        return (new Date(a.fechaRegistro as string).getTime() || 0) - (new Date(b.fechaRegistro as string).getTime() || 0);
      }
      if (this.ordenResultados === 'imc_desc') {
        return (b.imc || 0) - (a.imc || 0);
      }
      if (this.ordenResultados === 'imc_asc') {
        return (a.imc || 0) - (b.imc || 0);
      }
      return 0;
    });

    // Asignar filtrados y paginación
    this.resultadosFiltrados = lista;
    this.paginaActual = 1;
    this.totalPaginas = Math.max(1, Math.ceil(this.resultadosFiltrados.length / this.resultadosPorPagina));
  }

  // Obtener página actual
  getPaginaActual(): ResultadoSalud[] {
    const start = (this.paginaActual - 1) * this.resultadosPorPagina;
    return this.resultadosFiltrados.slice(start, start + this.resultadosPorPagina);
  }

  // Navegar páginas
  irAPagina(p: number) {
    if (p < 1 || p > this.totalPaginas) return;
    this.paginaActual = p;
  }

  // Abrir modal de detalles
  verDetalles(r: ResultadoSalud) {
    this.resultadoSeleccionado = r;
    
    const dialogRef = this.dialog.open(AdmResultDetailComponent, {
      width: '95vw',
      maxWidth: '900px',
      height: 'auto',
      maxHeight: '90vh',
      data: r,
      panelClass: 'modal-panel',
      disableClose: false,
      autoFocus: false,
      restoreFocus: true
    });

    dialogRef.afterClosed().subscribe(result => {
      console.log('Modal cerrado');
      this.resultadoSeleccionado = null;
    });
  }

  cerrarDetalles() {
    this.resultadoSeleccionado = null;
  }

  // Descargar reporte simple (JSON)
  descargarReporte(r: ResultadoSalud) {
    try {
      const contenido = JSON.stringify(r, null, 2);
      const blob = new Blob([contenido], { type: 'application/json;charset=utf-8' });
      const url = window.URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `resultado_${r.id || 'sin-id'}.json`;
      document.body.appendChild(a);
      a.click();
      a.remove();
      window.URL.revokeObjectURL(url);
    } catch (err) {
      console.error('Error descargando reporte:', err);
      this.error = 'No se pudo descargar el reporte.';
    }
  }

  // Eliminar resultado (confirmación + API)
  eliminarResultado(r: ResultadoSalud) {
    if (!r.id) return;
    const confirma = confirm('¿Eliminar este resultado? Acción irreversible.');
    if (!confirma) return;

    this.resultadosService.eliminarResultado(r.id).subscribe({
      next: () => {
        // Remover localmente y actualizar filtros
        this.resultados = this.resultados.filter(x => x.id !== r.id);
        this.aplicarFiltros();
      },
      error: (err: any) => {
        console.error('Error eliminando resultado:', err);
        alert('No se pudo eliminar el resultado. Intenta nuevamente.');
      }
    });
  }

  // Helper: formatear fecha en la vista
  formatearFecha(fecha?: string) {
    if (!fecha) return '';
    const d = new Date(fecha);
    if (isNaN(d.getTime())) return fecha;
    return d.toLocaleDateString('es-ES', { day: '2-digit', month: 'short', year: 'numeric' });
  }

  // Helper: obtener nombre completo del usuario
  nombreCompleto(r: ResultadoSalud): string {
    const u: any = (r as any).usuario || null;
    if (!u) return `Usuario #${(r as any)?.usuario?.id || 'N/A'}`;
    const parts: string[] = [];
    if (u.nombres) parts.push(u.nombres);
    if (u.apellidos) parts.push(u.apellidos);
    const full = parts.join(' ').trim();
    return full || `Usuario #${u.id || 'N/A'}`;
  }

  // Helper: iniciales a partir del usuario
  inicialesUsuario(r: ResultadoSalud): string {
    const u: any = (r as any).usuario || null;
    if (!u) return 'U';
    const nombre = (u.nombres || '').toString().trim();
    const apellido = (u.apellidos || '').toString().trim();
    const n = nombre ? nombre.split(' ')[0].charAt(0) : '';
    const a = apellido ? apellido.split(' ')[0].charAt(0) : '';
    const init = (n + a).toUpperCase();
    return init || `U${u.id || ''}`;
  }

  // Helper: devolver email si existe, sino ID
  obtenerEmail(r: ResultadoSalud): string {
    const u: any = (r as any).usuario || null;
    if (!u) return 'ID: N/A';
    if (u.email && u.email.toString().trim().length > 0) return u.email.toString();
    return 'ID: ' + (u.id || 'N/A');
  }

}
