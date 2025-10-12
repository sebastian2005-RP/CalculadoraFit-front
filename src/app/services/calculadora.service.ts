import { Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import { ApiService } from './api.service';
import { Calculadora } from '../models/calculadora.model';

@Injectable({
  providedIn: 'root'
})
export class CalculadoraService {

  private endpoint = 'calculadora';

  constructor(private api: ApiService) { }

  crearRegistro(calculadora: Calculadora): Observable<Calculadora> {
    return this.api.post<Calculadora>(this.endpoint, calculadora);
  }

  obtenerRegistros(): Observable<Calculadora[]> {
    return this.api.get<Calculadora[]>(this.endpoint);
  }

  obtenerRegistroPorId(id: number): Observable<Calculadora> {
    return this.api.get<Calculadora>(`${this.endpoint}/${id}`);
  }

  actualizarRegistro(id: number, calculadora: Calculadora): Observable<Calculadora> {
    return this.api.put<Calculadora>(`${this.endpoint}/${id}`, calculadora);
  }

  eliminarRegistro(id: number): Observable<void> {
    return this.api.delete<void>(`${this.endpoint}/${id}`);
  }

}
