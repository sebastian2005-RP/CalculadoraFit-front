import { Component, OnInit } from '@angular/core';
import { Router } from '@angular/router';
import { ResultadosaludService } from '../../../services/resultadosalud.service';
import { AuthService } from '../../../services/auth.service';

@Component({
  selector: 'app-cl-historial',
  templateUrl: './cl-historial.component.html',
  styleUrls: ['./cl-historial.component.css']
})
export class ClHistorialComponent implements OnInit {

  historialResultados: any[] = [];
  cargandoHistorial = false;
  resultadoSeleccionado: any = null;
  busquedaFiltro = '';

  constructor(
    private resultadosaludService: ResultadosaludService,
    private authService: AuthService,
    private router: Router
  ) { }

  ngOnInit(): void {
    this.cargarHistorial();
  }

  // 📋 Cargar historial de cálculos
  cargarHistorial() {
    const usuarioId = this.authService.obtenerIdUsuarioActual();
    
    if (!usuarioId) {
      alert('Debes estar logueado para ver tu historial');
      this.router.navigate(['/cl-login']);
      return;
    }

    this.cargandoHistorial = true;

    this.resultadosaludService.obtenerResultadosPorUsuario(usuarioId).subscribe({
      next: (resultados: any[]) => {
        this.historialResultados = resultados.sort((a, b) => {
          return new Date(b.fechaCreacion).getTime() - new Date(a.fechaCreacion).getTime();
        });
        this.cargandoHistorial = false;
        console.log('✅ Historial cargado:', this.historialResultados);
      },
      error: (err: any) => {
        console.error('❌ Error al cargar historial:', err);
        alert('Error al cargar el historial. Intenta de nuevo.');
        this.cargandoHistorial = false;
      }
    });
  }

  // 👁️ Ver detalles de un resultado del historial
  verDetalleResultado(resultado: any) {
    this.resultadoSeleccionado = resultado;
    window.scrollTo(0, 0);
  }

  // ❌ Cerrar vista de detalles
  cerrarDetalleResultado() {
    this.resultadoSeleccionado = null;
  }

  // 📥 Descargar resultado como JSON
  descargarResultado(resultado: any) {
    const datos = {
      imc: resultado.imc,
      pesoIdeal: resultado.pesoIdeal,
      caloriasDiarias: resultado.caloriasDiarias,
      litrosAgua: resultado.litrosAgua,
      diagnostico: resultado.diagnostico,
      recomendaciones: resultado.recomendaciones,
      fechaCreacion: resultado.fechaCreacion
    };

    const elemento = document.createElement('a');
    elemento.href = 'data:text/json;charset=utf-8,' + encodeURIComponent(JSON.stringify(datos, null, 2));
    elemento.download = `resultado_salud_${new Date().getTime()}.json`;
    document.body.appendChild(elemento);
    elemento.click();
    document.body.removeChild(elemento);
    
    alert('✅ Descarga iniciada');
  }

  // 🗑️ Eliminar resultado del historial
  eliminarResultado(id: number) {
    if (confirm('¿Estás seguro de que deseas eliminar este resultado?')) {
      this.resultadosaludService.eliminarResultado(id).subscribe({
        next: () => {
          this.historialResultados = this.historialResultados.filter(r => r.id !== id);
          this.cerrarDetalleResultado();
          alert('✅ Resultado eliminado correctamente');
        },
        error: (err: any) => {
          console.error('❌ Error al eliminar:', err);
          alert('Error al eliminar el resultado');
        }
      });
    }
  }

  // 🔍 Filtrar resultados por búsqueda
  get resultadosFiltrados() {
    if (!this.busquedaFiltro.trim()) {
      return this.historialResultados;
    }

    const filtro = this.busquedaFiltro.toLowerCase();
    return this.historialResultados.filter(resultado => 
      resultado.diagnostico.toLowerCase().includes(filtro) ||
      resultado.imc.toString().includes(filtro)
    );
  }

}
