import { Component, OnInit } from '@angular/core';
import { ContactoService } from '../../../services/contacto.service';
import { Contacto } from '../../../models/contacto.model';

interface MensajeContacto {
  id: number;
  nombreCompleto: string;
  email: string;
  telefono?: string;
  asunto: string;
  mensaje: string;
  leido: boolean;
  respondido: boolean;
  fecha: string; // ISO string
}

@Component({
  selector: 'app-adm-mensajes',
  templateUrl: './adm-mensajes.component.html',
  styleUrls: ['./adm-mensajes.component.css']
})
export class AdmMensajesComponent implements OnInit {

  // Datos
  mensajes: MensajeContacto[] = [];
  mensajesFiltrados: MensajeContacto[] = [];
  selectedMessage: MensajeContacto | null = null;

  // Contadores/estadísticas
  totalMensajes: number = 0;
  mensajesNoLeidos: number = 0;
  mensajesRespondidos: number = 0;
  mensajesPendientes: number = 0;

  // UI / filtros
  terminoBusqueda: string = '';
  filtroEstado: string = '';
  filtroFecha: string = '';

  // Paginación
  paginaActual: number = 1;
  mensajesPorPagina: number = 8;
  totalPaginas: number = 1;

  cargando: boolean = false;

  constructor(private contactoService: ContactoService) { }

  ngOnInit(): void {
    this.cargarMensajesDesdeAPI();
  }

  // Cargar mensajes reales desde la API usando ContactoService
  private cargarMensajesDesdeAPI() {
    this.cargando = true;
    this.contactoService.obtenerContactos().subscribe({
      next: (res: Contacto[]) => {
        // Mapear Contacto -> MensajeContacto
        this.mensajes = res.map((c, idx) => ({
          id: c.id || idx + 1,
          nombreCompleto: c.nombreCompleto,
          email: c.email,
          telefono: c.telefono || '',
          asunto: c.asunto,
          mensaje: c.mensaje,
          // si tu backend no trae leido/respondido/fecha, se asignan valores por defecto
          leido: (c as any).leido ?? false,
          respondido: (c as any).respondido ?? false,
          fecha: (c as any).fecha || new Date().toISOString()
        } as MensajeContacto));

        this.cargando = false;
        this.aplicarFiltros();
      },
      error: err => {
        console.error('Error cargando contactos:', err);
        this.cargando = false;
      }
    });
  }

  // Aplicar filtros y ordenamiento
  aplicarFiltros() {
    let lista = [...this.mensajes];

    // Búsqueda por nombre/email/asunto/mensaje
    if (this.terminoBusqueda && this.terminoBusqueda.trim().length > 0) {
      const term = this.terminoBusqueda.toLowerCase().trim();
      lista = lista.filter(m => {
        const posible = [m.nombreCompleto, m.email, m.asunto, m.mensaje].join(' ');
        return posible.toLowerCase().includes(term);
      });
    }

    // Filtrar por estado
    if (this.filtroEstado) {
      lista = lista.filter(m => {
        if (this.filtroEstado === 'unread') return !m.leido;
        if (this.filtroEstado === 'read') return m.leido && !m.respondido;
        if (this.filtroEstado === 'responded') return m.respondido;
        return true;
      });
    }

    // Filtrar por fecha (today, week, month)
    if (this.filtroFecha) {
      const now = new Date();
      lista = lista.filter(m => {
        if (!m.fecha) return false;
        const fecha = new Date(m.fecha);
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

    // Ordenar por fecha descendente
    lista.sort((a, b) => (new Date(b.fecha).getTime() || 0) - (new Date(a.fecha).getTime() || 0));

    // Asignar filtrados y paginación
    this.mensajesFiltrados = lista;
    this.paginaActual = 1;
    this.totalPaginas = Math.max(1, Math.ceil(this.mensajesFiltrados.length / this.mensajesPorPagina));

    // Estadísticas
    this.totalMensajes = this.mensajes.length;
    this.mensajesNoLeidos = this.mensajes.filter(m => !m.leido).length;
    this.mensajesRespondidos = this.mensajes.filter(m => m.respondido).length;
    this.mensajesPendientes = this.mensajes.filter(m => !m.respondido).length;
  }

  limpiarFiltros() {
    this.terminoBusqueda = '';
    this.filtroEstado = '';
    this.filtroFecha = '';
    this.aplicarFiltros();
  }

  // Paginación simple
  getPaginaActual(): MensajeContacto[] {
    const start = (this.paginaActual - 1) * this.mensajesPorPagina;
    return this.mensajesFiltrados.slice(start, start + this.mensajesPorPagina);
  }

  irAPagina(p: number) {
    if (p < 1 || p > this.totalPaginas) return;
    this.paginaActual = p;
  }

  // Acciones
  verMensaje(m: MensajeContacto) {
    // Marcar como leído y abrir detalle (aquí simplemente guardamos en selectedMessage)
    m.leido = true;
    this.selectedMessage = m;
    this.aplicarFiltros();
  }

  responderMensaje(m: MensajeContacto) {
    // Marcar como respondido y abrir mailto
    m.respondido = true;
    this.aplicarFiltros();
    // Abrir el correo por defecto (si existe email)
    if (m.email) {
      const asunto = encodeURIComponent(`Re: ${m.asunto}`);
      const cuerpo = encodeURIComponent(`Hola ${m.nombreCompleto},%0D%0A%0D%0A`);
      window.location.href = `mailto:${m.email}?subject=${asunto}&body=${cuerpo}`;
    }
  }

  eliminarMensaje(m: MensajeContacto) {
    const ok = window.confirm('¿Eliminar mensaje seleccionado? Esta acción no se puede deshacer.');
    if (!ok) return;
    const idx = this.mensajes.findIndex(x => x.id === m.id);
    if (idx >= 0) {
      this.mensajes.splice(idx, 1);
      this.aplicarFiltros();
    }
  }

  marcarTodosComoLeidos() {
    this.mensajes.forEach(m => m.leido = true);
    this.aplicarFiltros();
  }

  exportarMensajes() {
    try {
      const contenido = JSON.stringify(this.mensajesFiltrados.length ? this.mensajesFiltrados : this.mensajes, null, 2);
      const blob = new Blob([contenido], { type: 'application/json;charset=utf-8' });
      const url = window.URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `mensajes_export_${new Date().toISOString().slice(0,10)}.json`;
      document.body.appendChild(a);
      a.click();
      a.remove();
      window.URL.revokeObjectURL(url);
    } catch (err) {
      console.error('Error exportando mensajes:', err);
    }
  }

  // Utilidades
  obtenerIniciales(nombre: string): string {
    if (!nombre) return '';
    const partes = nombre.trim().split(/\s+/);
    const first = partes[0] || '';
    const last = partes.length > 1 ? partes[partes.length - 1] : '';
    return (first.charAt(0) + (last ? last.charAt(0) : '')).toUpperCase();
  }

  formatearFecha(fecha?: string) {
    if (!fecha) return '';
    const d = new Date(fecha);
    if (isNaN(d.getTime())) return fecha;
    return d.toLocaleString('es-ES', { day: '2-digit', month: 'short', year: 'numeric' });
  }

}
