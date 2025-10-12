import { Injectable } from '@angular/core';
import { BehaviorSubject } from 'rxjs';
import { Usuario } from '../models/usuario.model';

@Injectable({
  providedIn: 'root'
})
export class AuthService {

  constructor() { }

  private usuarioSubject = new BehaviorSubject<Usuario | null>
  (this.obtenerUsuarioLocalStorage());
  usuario$ = this.usuarioSubject.asObservable();

  private obtenerUsuarioLocalStorage(): Usuario | null {
    const usuario = localStorage.getItem('usuario');
    return usuario ? JSON.parse(usuario) : null;
  }

  setUsuario(usuario: Usuario) {
    localStorage.setItem('usuario', JSON.stringify(usuario));
    this.usuarioSubject.next(usuario);
  }

  logout() {
    localStorage.removeItem('usuario');
    this.usuarioSubject.next(null);
  }

  // 👤 Método público para obtener el usuario actual
  obtenerUsuarioActual(): Usuario | null {
    return this.obtenerUsuarioLocalStorage();
  }

  // 🔢 Método público para obtener solo el ID del usuario logueado
  obtenerIdUsuarioActual(): number | null {
    const usuario = this.obtenerUsuarioLocalStorage();
    return usuario?.id || null;
  }

  // 👑 Métodos para manejo de roles
  getUserRole(): 'USER' | 'ADMIN' | null {
    const user = this.obtenerUsuarioActual();
    return user ? user.rol || 'USER' : null;
  }

  isAdmin(): boolean {
    return this.getUserRole() === 'ADMIN';
  }

  isUser(): boolean {
    return this.getUserRole() === 'USER';
  }

  isLoggedIn(): boolean {
    return this.obtenerUsuarioActual() !== null;
  }
}
