import { Component, OnInit } from '@angular/core';
import { AuthService } from '../../../services/auth.service';
import { UsuarioService } from '../../../services/usuario.service';
import { Usuario } from '../../../models/usuario.model';
import { AlertService } from '../../../services/alert.service';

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
    private usuarioService: UsuarioService,
    private alertService: AlertService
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
      this.alertService.exitoso('Perfil Actualizado', 'Tus cambios han sido guardados correctamente');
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
      this.alertService.exitoso('Contraseña Actualizada', 'Tu contraseña ha sido cambiada correctamente');
    }, 1500);
  }

  validarPassword(): boolean {
    if (!this.formSeguridad.passwordActual) {
      this.alertService.advertencia('Campo Vacío', 'Ingresa tu contraseña actual');
      return false;
    }
    if (!this.formSeguridad.passwordNueva || this.formSeguridad.passwordNueva.length < 6) {
      this.alertService.advertencia('Contraseña Débil', 'La nueva contraseña debe tener al menos 6 caracteres');
      return false;
    }
    if (this.formSeguridad.passwordNueva !== this.formSeguridad.passwordConfirmar) {
      this.alertService.error('Contraseñas No Coinciden', 'Las contraseñas no son iguales');
      return false;
    }
    return true;
  }

  guardarPrivacidad(): void {
    this.cargando = true;
    // TODO: Implementar llamada al servicio
    setTimeout(() => {
      this.cargando = false;
      this.alertService.exitoso('Privacidad Actualizada', 'Tus configuraciones de privacidad han sido guardadas');
    }, 1500);
  }

  guardarNotificaciones(): void {
    this.cargando = true;
    // TODO: Implementar llamada al servicio
    setTimeout(() => {
      this.cargando = false;
      this.alertService.exitoso('Notificaciones Actualizadas', 'Tus preferencias de notificaciones han sido guardadas');
    }, 1500);
  }

  descargarDatos(): void {
    this.alertService.info('Descargando Datos', 'Tu información está siendo descargada...');
    // TODO: Implementar descarga de datos en JSON
  }

  eliminarCuenta(): void {
    this.alertService.confirmar(
      '⚠️ ¡Atención!',
      'Esta acción es irreversible. Se eliminarán todos tus datos. ¿Estás seguro?',
      'Sí, Eliminar'
    ).then((result) => {
      if (result.isConfirmed) {
        this.alertService.cargando('Eliminando cuenta...');
        setTimeout(() => {
          this.alertService.exitoso('Cuenta Eliminada', 'Tu cuenta ha sido eliminada exitosamente');
          setTimeout(() => {
            window.location.href = '/inicio';
          }, 2000);
        }, 1500);
      }
    });
  }

  limpiarMensajes(): void {
    this.mensajeExito = '';
    this.mensajeError = '';
  }

}
