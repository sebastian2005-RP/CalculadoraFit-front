import { Injectable } from '@angular/core';
import { CanActivate, ActivatedRouteSnapshot, Router } from '@angular/router';
import { AuthService } from '../services/auth.service';

@Injectable({
  providedIn: 'root'
})
export class RoleGuard implements CanActivate {
  
  constructor(
    private authService: AuthService, 
    private router: Router
  ) {}

  canActivate(route: ActivatedRouteSnapshot): boolean {
    const requiredRole = route.data['role'] as 'USER' | 'ADMIN';
    const userRole = this.authService.getUserRole();
    
    // ✅ Verificar si el usuario está logueado
    if (!this.authService.isLoggedIn()) {
      this.router.navigate(['/login']);
      return false;
    }

    // ✅ Verificar si tiene el rol requerido
    if (requiredRole && userRole !== requiredRole) {
      // 🔄 Redirigir según el rol actual
      if (userRole === 'ADMIN') {
        this.router.navigate(['/admin/dashboard']);
      } else if (userRole === 'USER') {
        this.router.navigate(['/cl-body']); // Página principal de usuarios
      } else {
        this.router.navigate(['/login']);
      }
      
      // 🚫 Mostrar mensaje de acceso denegado
      alert('⚠️ No tienes permisos para acceder a esta página');
      return false;
    }

    return true;
  }
}