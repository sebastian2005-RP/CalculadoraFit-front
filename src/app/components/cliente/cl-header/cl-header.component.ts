import { Component, OnInit } from '@angular/core';
import { MatDialog } from '@angular/material/dialog';
import { Router } from '@angular/router';
import { ClLoginComponent } from '../cl-login/cl-login.component';
import { ClRegisterComponent } from '../cl-register/cl-register.component';
import { Usuario } from '../../../models/usuario.model';
import { AuthService } from '../../../services/auth.service';
import { AlertService } from '../../../services/alert.service';

@Component({
  selector: 'app-cl-header',
  templateUrl: './cl-header.component.html',
  styleUrls: ['./cl-header.component.css']
})
export class ClHeaderComponent implements OnInit {

  usuarioLogueado: Usuario | null = null;
  nombreCorto: string = 'Usuario';
  mostrarMenu: boolean = false;
  
  // 📋 Propiedades para menú de cuenta
  mostrarMenuCuenta = false;

  constructor(
    private dialog: MatDialog,
    public authService: AuthService,  // 👈 Hacer público para usar en el template
    private alertService: AlertService,
    private router: Router
  ) { }

  ngOnInit(): void {
    this.authService.usuario$.subscribe(usuario => {
      this.usuarioLogueado = usuario;
      // ✅ Verificar que el usuario y nombres existan antes de hacer split
      this.nombreCorto = usuario && usuario.nombres ? usuario.nombres.split(' ')[0] : 'Usuario';
    });
  }

  abrirLogin() {
    const dialogRef = this.dialog.open(ClLoginComponent, {
      width: '400px' // puedes ajustar el tamaño
    });

    dialogRef.afterClosed().subscribe(result => {
      if (result) {
        console.log('Usuario logueado:', result);
        this.usuarioLogueado = result;
        // Aquí podrías guardar la info en un servicio de sesión
        // Guardar en localStorage para persistencia
        this.nombreCorto = result.nombres ?? 'Usuario';
      }
    });
  }

  abrirRegistro(): void {
    const dialogRef = this.dialog.open(ClRegisterComponent, {
      width: '400px'
    });

    dialogRef.afterClosed().subscribe(result => {
      if (result) {
        console.log('Usuario registrado:', result);
        this.usuarioLogueado = result;

        // Guardar en localStorage
        localStorage.setItem('usuario', JSON.stringify(result));
      }
    });
  }

  cerrarSesion(): void {
    // Pedir confirmación antes de cerrar sesión
    this.alertService.confirmar('Cerrar sesión', '¿Estás seguro que deseas cerrar sesión?', 'Cerrar sesión')
      .then(result => {
        if (result.isConfirmed) {
          // Usar método centralizado de AuthService
          this.authService.logout();
          this.mostrarMenuCuenta = false;
          this.alertService.exitoso('Sesión cerrada', 'Has cerrado sesión correctamente');
          // Redirigir a inicio
          this.router.navigate(['/cl-body']);
        }
      });
  }
 
  
  toggleMenu(): void {
    this.mostrarMenu = !this.mostrarMenu;
  }

  // Cerrar menú cuando se hace click fuera
  cerrarMenu(): void {
    this.mostrarMenu = false;
  }

  // 👤 Alternar menú de cuenta
  toggleMenuCuenta() {
    this.mostrarMenuCuenta = !this.mostrarMenuCuenta;
  }

  // 📋 Navegar a historial
  irAHistorial() {
    this.mostrarMenuCuenta = false;
    this.router.navigate(['/cl-historial']);
  }

  // ⚙️ Navegar a configuración
  irAConfiguracion() {
    this.mostrarMenuCuenta = false;
    this.router.navigate(['/cl-configuracion']);
  }
}
