import { Component, OnInit } from '@angular/core';
import { Router } from '@angular/router';
import { AuthService } from '../../../services/auth.service';
import { Usuario } from '../../../models/usuario.model';

@Component({
  selector: 'app-admin-layout',
  templateUrl: './admin-layout.component.html',
  styleUrls: ['./admin-layout.component.css']
})
export class AdminLayoutComponent implements OnInit {

  usuarioAdmin: Usuario | null = null;
  sidebarCollapsed = false;

  constructor(
    private router: Router,
    private authService: AuthService
  ) { }

  ngOnInit(): void {
    // 🔐 Verificar que el usuario actual es admin
    this.usuarioAdmin = this.authService.obtenerUsuarioActual();
    
    if (!this.authService.isAdmin()) {
      console.warn('⚠️ Acceso denegado: Usuario no es admin');
      this.router.navigate(['/cl-body']); // Redirigir a página principal
    }
  }

  // 🎛️ Toggle sidebar
  toggleSidebar() {
    this.sidebarCollapsed = !this.sidebarCollapsed;
  }

  // 🚪 Cerrar sesión
  logout() {
    this.authService.logout();
    this.router.navigate(['/cl-body']); // Redirigir a página principal
  }

  // 🏠 Volver al sitio principal
  volverAlSitio() {
    this.router.navigate(['/cl-body']); // Redirigir a página principal
  }
}