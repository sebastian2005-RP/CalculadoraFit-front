import { Component, OnInit } from '@angular/core';
import { Router } from '@angular/router';
import { UsuarioService, LoginResponse } from '../../../services/usuario.service';
import { Usuario } from '../../../models/usuario.model';
import { MatDialogRef, MatDialog } from '@angular/material/dialog';
import { ClRegisterComponent } from '../cl-register/cl-register.component';
import { AuthService } from '../../../services/auth.service';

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
        
        // 🔄 Redirigir según el rol del usuario
        this.dialogRef.close(this.usuario);
        
        switch (response.usuario.rol) {
          case 'ADMIN':
            console.log('🔑 Redirigiendo a panel admin');
            this.router.navigate(['/admin/dashboard']);
            break;
          case 'USER':
          default:
            console.log('👤 Redirigiendo a página principal');
            this.router.navigate(['/cl-body']); // Página principal del usuario
            break;
        }
      } else {
        this.error = 'Error en la respuesta del servidor';
      }
    },
    error: (err) => {
      console.error('Error login', err);
      this.error = 'Email o contraseña incorrectos';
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
