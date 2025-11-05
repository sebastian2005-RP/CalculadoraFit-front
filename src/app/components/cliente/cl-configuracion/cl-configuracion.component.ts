import { Component, OnInit } from '@angular/core';
import { AuthService } from '../../../services/auth.service';
import { UsuarioService } from '../../../services/usuario.service';
import { Usuario } from '../../../models/usuario.model';

@Component({
  selector: 'app-cl-configuracion',
  templateUrl: './cl-configuracion.component.html',
  styleUrls: ['./cl-configuracion.component.css']
})
export class ClConfiguracionComponent implements OnInit {

  usuarioActual: Usuario | null = null;
  formularioActivo: string = 'perfil'; // 'perfil' | 'seguridad' | 'privacidad' | 'notificaciones'
  cargando: boolean = false;
  mensajeExito: string = '';
  mensajeError: string = '';

  // Formulario de perfil
  formPerfil = {
    nombres: '',
    email: '',
    telefono: '',
    fechaNacimiento: ''
  };

  // Formulario de seguridad
  formSeguridad = {
    passwordActual: '',
    passwordNueva: '',
    passwordConfirmar: ''
  };

  // Configuraciones de privacidad
  privacidad = {
    perfilPublico: false,
    compartirDatos: false,
    notificacionesEmail: true,
    notificacionesSMS: false
  };

  // Configuraciones de notificaciones
  notificaciones = {
    calculosNuevos: true,
    actualizacionesBlog: true,
    ofertas: false,
    recordatorios: true
  };

  constructor(
    private authService: AuthService,
    private usuarioService: UsuarioService
  ) { }

  ngOnInit(): void {
    this.cargarDatosUsuario();
  }

  cargarDatosUsuario(): void {
    this.authService.usuario$.subscribe(usuario => {
      if (usuario) {
        this.usuarioActual = usuario;
        this.formPerfil = {
          nombres: usuario.nombres || '',
          email: usuario.email || '',
          telefono: usuario.telefono || '',
          fechaNacimiento: usuario.fechaNacimiento ? String(usuario.fechaNacimiento) : ''
        };
      }
    });
  }

  seleccionarFormulario(formulario: string): void {
    this.formularioActivo = formulario;
    this.limpiarMensajes();
  }

  guardarPerfil(): void {
    this.cargando = true;
    // TODO: Implementar llamada al servicio para guardar cambios
    setTimeout(() => {
      this.cargando = false;
      this.mostrarExito('Perfil actualizado correctamente');
    }, 1500);
  }

  cambiarPassword(): void {
    if (!this.validarPassword()) {
      return;
    }

    this.cargando = true;
    // TODO: Implementar llamada al servicio para cambiar contraseña
    setTimeout(() => {
      this.cargando = false;
      this.formSeguridad = {
        passwordActual: '',
        passwordNueva: '',
        passwordConfirmar: ''
      };
      this.mostrarExito('Contraseña actualizada correctamente');
    }, 1500);
  }

  validarPassword(): boolean {
    if (!this.formSeguridad.passwordActual) {
      this.mostrarError('Ingresa tu contraseña actual');
      return false;
    }
    if (!this.formSeguridad.passwordNueva || this.formSeguridad.passwordNueva.length < 6) {
      this.mostrarError('La nueva contraseña debe tener al menos 6 caracteres');
      return false;
    }
    if (this.formSeguridad.passwordNueva !== this.formSeguridad.passwordConfirmar) {
      this.mostrarError('Las contraseñas no coinciden');
      return false;
    }
    return true;
  }

  guardarPrivacidad(): void {
    this.cargando = true;
    // TODO: Implementar llamada al servicio
    setTimeout(() => {
      this.cargando = false;
      this.mostrarExito('Configuración de privacidad actualizada');
    }, 1500);
  }

  guardarNotificaciones(): void {
    this.cargando = true;
    // TODO: Implementar llamada al servicio
    setTimeout(() => {
      this.cargando = false;
      this.mostrarExito('Preferencias de notificaciones guardadas');
    }, 1500);
  }

  descargarDatos(): void {
    this.mostrarExito('Descargando tus datos...');
    // TODO: Implementar descarga de datos en JSON
  }

  eliminarCuenta(): void {
    const confirmacion = confirm(
      '⚠️ ¿Estás seguro? Esta acción no se puede deshacer. Se eliminarán todos tus datos y no podrás acceder a tu cuenta.'
    );
    
    if (confirmacion) {
      this.cargando = true;
      // TODO: Implementar eliminación de cuenta
      setTimeout(() => {
        this.cargando = false;
        this.mostrarExito('Cuenta eliminada correctamente');
        // Redirigir a inicio
        setTimeout(() => {
          window.location.href = '/inicio';
        }, 2000);
      }, 1500);
    }
  }

  mostrarExito(mensaje: string): void {
    this.mensajeExito = mensaje;
    setTimeout(() => this.limpiarMensajes(), 4000);
  }

  mostrarError(mensaje: string): void {
    this.mensajeError = mensaje;
    setTimeout(() => this.limpiarMensajes(), 4000);
  }

  limpiarMensajes(): void {
    this.mensajeExito = '';
    this.mensajeError = '';
  }

}
