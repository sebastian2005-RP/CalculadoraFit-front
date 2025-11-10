import { Component, OnInit } from '@angular/core';
import { Router } from '@angular/router';
import { ResultadosaludService } from '../../../services/resultadosalud.service';
import { AuthService } from '../../../services/auth.service';
import { AlertService } from '../../../services/alert.service';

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
    private alertService: AlertService,
    private router: Router
  ) { }

  ngOnInit(): void {
    this.cargarHistorial();
  }

  // 📋 Cargar historial de cálculos
  cargarHistorial() {
    const usuarioId = this.authService.obtenerIdUsuarioActual();
    
    if (!usuarioId) {
      this.alertService.error('No Autenticado', 'Debes iniciar sesión para ver tu historial');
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
        this.alertService.error('Error', 'No pudimos cargar tu historial. Intenta de nuevo.');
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
    
    this.alertService.toast('📥 Descarga iniciada correctamente', 'success');
  }

  // 🗑️ Eliminar resultado del historial
  eliminarResultado(id: number) {
    this.alertService.confirmar(
      '¿Eliminar Resultado?',
      'Esta acción no se puede deshacer. El resultado será eliminado permanentemente.'
    ).then((result) => {
      if (result.isConfirmed) {
        this.alertService.cargando('Eliminando...');
        
        this.resultadosaludService.eliminarResultado(id).subscribe({
          next: () => {
            this.historialResultados = this.historialResultados.filter(r => r.id !== id);
            this.cerrarDetalleResultado();
            this.alertService.exitoso('Eliminado', 'El resultado ha sido eliminado correctamente');
          },
          error: (err: any) => {
            console.error('❌ Error al eliminar:', err);
            this.alertService.error('Error', 'No pudimos eliminar el resultado');
          }
        });
      }
    });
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
