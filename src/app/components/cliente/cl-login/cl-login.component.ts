import { Component, OnInit } from '@angular/core';
import { Router } from '@angular/router';
import { UsuarioService, LoginResponse } from '../../../services/usuario.service';
import { Usuario } from '../../../models/usuario.model';
import { MatDialogRef, MatDialog } from '@angular/material/dialog';
import { ClRegisterComponent } from '../cl-register/cl-register.component';
import { AuthService } from '../../../services/auth.service';
import { AlertService } from '../../../services/alert.service';

@Component({
  selector: 'app-cl-login',
  templateUrl: './cl-login.component.html',
  styleUrls: ['./cl-login.component.css']
})
export class ClLoginComponent implements OnInit {

  email = '';
  password = '';
  usuario?: Usuario;
  error = '';

  constructor(
    private usuarioService: UsuarioService,
    private authService: AuthService,
    private alertService: AlertService,
    private router: Router,
    public dialogRef: MatDialogRef<ClLoginComponent>,
    private dialog: MatDialog
  ) { }

  ngOnInit(): void {
  }

  onLogin() {
    this.usuarioService.login(this.email, this.password).subscribe({
      next: (response) => {
        console.log('Login exitoso', response);
        
        // ✅ Extraer solo el usuario de la respuesta
        if (response.success && response.usuario) {
          this.usuario = response.usuario;
          this.error = '';
          
          // 🔐 Guardar solo el usuario en AuthService
          this.authService.setUsuario(response.usuario);
          
          // ✨ Mostrar alerta de bienvenida
          this.alertService.exitoso(
            `¡Bienvenido ${response.usuario.nombres}!`,
            'Has iniciado sesión correctamente'
          );
          
          // 🔄 Redirigir según el rol del usuario
          this.dialogRef.close(this.usuario);
          
          setTimeout(() => {
            const usuarioData = response.usuario;
            if (usuarioData) {
              switch (usuarioData.rol) {
                case 'ADMIN':
                  console.log('🔑 Redirigiendo a panel admin');
                  this.router.navigate(['/admin/dashboard']);
                  break;
                case 'USER':
                default:
                  console.log('👤 Redirigiendo a página principal');
                  this.router.navigate(['/cl-body']);
                  break;
              }
            }
          }, 1500);
        } else {
          this.alertService.error('Error', 'Error en la respuesta del servidor');
        }
      },
      error: (err) => {
        console.error('Error login', err);
        this.alertService.error(
          'Credenciales Inválidas',
          'El email o contraseña son incorrectos. Intenta nuevamente.'
        );
      }
    });
  }

  onClose() {
    this.dialogRef.close();
  }
  
  abrirRegistro() {
  this.dialogRef.close();
  this.dialog.open(ClRegisterComponent, {
    width: '400px'
  });
  }
}
