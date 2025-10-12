import { Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import { ApiService } from './api.service';
import { Usuario } from '../models/usuario.model'

// 🔐 Interfaz para la respuesta del login
export interface LoginResponse {
  success: boolean;
  message: string;
  usuario?: Usuario;
}

@Injectable({
  providedIn: 'root'
})
export class UsuarioService {
  private endpoint = 'usuarios';

  constructor(private api: ApiService) {}

  listar(): Observable<Usuario[]> {
    return this.api.get<Usuario[]>(this.endpoint);
  }

  crear(usuario: Usuario): Observable<Usuario> {
    return this.api.post<Usuario>(this.endpoint, usuario);
  }

  obtener(id: number): Observable<Usuario> {
    return this.api.get<Usuario>(`${this.endpoint}/${id}`);
  }

  actualizar(id: number, usuario: Usuario): Observable<Usuario> {
    return this.api.put<Usuario>(`${this.endpoint}/${id}`, usuario);
  }

  eliminar(id: number): Observable<void> {
    return this.api.delete<void>(`${this.endpoint}/${id}`);
  }

  login(email: string, password: string): Observable<LoginResponse> {
    return this.api.post<LoginResponse>(`${this.endpoint}/login`, { email, password });
  }
}