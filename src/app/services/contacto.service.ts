import { Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import { Contacto } from '../models/contacto.model';
import { ApiService } from './api.service';

@Injectable({
  providedIn: 'root'
})
export class ContactoService {

  private endpoint = 'contactos';

  constructor(private api: ApiService) { }

  crearContacto(contacto: Contacto): Observable<Contacto> {
    return this.api.post<Contacto>(this.endpoint, contacto);
  }

  obtenerContactos(): Observable<Contacto[]> {
    return this.api.get<Contacto[]>(this.endpoint);
  }

  obtenerContactoPorId(id: number): Observable<Contacto> {
    return this.api.get<Contacto>(`${this.endpoint}/${id}`);
  }

  actualizarContacto(id: number, contacto: Contacto): Observable<Contacto> {
    return this.api.put<Contacto>(`${this.endpoint}/${id}`, contacto);
  }

  eliminarContacto(id: number): Observable<void> {
    return this.api.delete<void>(`${this.endpoint}/${id}`);
  }

}
