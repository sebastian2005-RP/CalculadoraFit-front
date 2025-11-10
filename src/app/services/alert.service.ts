import { Injectable } from '@angular/core';
import Swal from 'sweetalert2';

@Injectable({
  providedIn: 'root'
})
export class AlertService {

  constructor() { }

  /**
   * Mostrar alerta de éxito
   */
  exitoso(titulo: string, mensaje?: string): Promise<any> {
    return Swal.fire({
      icon: 'success',
      title: titulo,
      text: mensaje || '',
      confirmButtonColor: '#2b8a6b',
      confirmButtonText: 'Aceptar',
      timer: 3000,
      timerProgressBar: true,
      backdrop: 'rgba(0,0,0,0.4)',
      showConfirmButton: true
    });
  }

  /**
   * Mostrar alerta de error
   */
  error(titulo: string, mensaje?: string): Promise<any> {
    return Swal.fire({
      icon: 'error',
      title: titulo,
      text: mensaje || '',
      confirmButtonColor: '#d32f2f',
      confirmButtonText: 'Aceptar',
      backdrop: 'rgba(0,0,0,0.4)'
    });
  }

  /**
   * Mostrar alerta de advertencia
   */
  advertencia(titulo: string, mensaje?: string): Promise<any> {
    return Swal.fire({
      icon: 'warning',
      title: titulo,
      text: mensaje || '',
      confirmButtonColor: '#f57f17',
      confirmButtonText: 'Aceptar',
      backdrop: 'rgba(0,0,0,0.4)'
    });
  }

  /**
   * Mostrar alerta de información
   */
  info(titulo: string, mensaje?: string): Promise<any> {
    return Swal.fire({
      icon: 'info',
      title: titulo,
      text: mensaje || '',
      confirmButtonColor: '#1976d2',
      confirmButtonText: 'Aceptar',
      backdrop: 'rgba(0,0,0,0.4)'
    });
  }

  /**
   * Mostrar confirmación (Sí/No)
   */
  confirmar(titulo: string, mensaje?: string, textoConfirmar: string = 'Sí'): Promise<any> {
    return Swal.fire({
      icon: 'question',
      title: titulo,
      text: mensaje || '',
      showCancelButton: true,
      confirmButtonColor: '#2b8a6b',
      cancelButtonColor: '#d32f2f',
      confirmButtonText: textoConfirmar,
      cancelButtonText: 'Cancelar',
      backdrop: 'rgba(0,0,0,0.4)'
    });
  }

  /**
   * Mostrar carga/spinner
   */
  cargando(titulo: string = 'Cargando...'): void {
    Swal.fire({
      icon: 'info',
      title: titulo,
      allowOutsideClick: false,
      allowEscapeKey: false,
      didOpen: async () => {
        await Swal.showLoading();
      }
    });
  }

  /**
   * Cerrar alerta actual
   */
  cerrar(): void {
    Swal.close();
  }

  /**
   * Mostrar toast (alerta pequeña en esquina)
   */
  toast(titulo: string, tipo: 'success' | 'error' | 'warning' | 'info' = 'info'): Promise<any> {
    const Toast = Swal.mixin({
      toast: true,
      position: 'top-end',
      showConfirmButton: false,
      timer: 3000,
      timerProgressBar: true,
      didOpen: (toast) => {
        toast.addEventListener('mouseenter', Swal.stopTimer);
        toast.addEventListener('mouseleave', Swal.resumeTimer);
      }
    });

    return Toast.fire({
      icon: tipo,
      title: titulo
    });
  }
}
