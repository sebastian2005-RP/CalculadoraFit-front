import { Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import { ApiService } from './api.service';
import { ResultadoSalud } from '../models/resultadosalud.model';

@Injectable({
  providedIn: 'root'
})
export class ResultadosaludService {

  private endpoint = 'resultados';

  constructor(private api: ApiService) { }

  // 🏥 Guardar resultado (coincide con @PostMapping en backend)
  guardarResultado(resultado: ResultadoSalud): Observable<ResultadoSalud> {
    console.log('🔵 ResultadosaludService - Guardando resultado:', resultado);
    console.log('🔵 Endpoint completo:', this.endpoint);
    return this.api.post<ResultadoSalud>(this.endpoint, resultado);
  }

  // 🆕 Guardar resultado con usuarioId en URL (nuevo endpoint alternativo)
  guardarResultadoConUsuarioId(resultado: any, usuarioId: number): Observable<ResultadoSalud> {
    const endpointAlternativo = `${this.endpoint}/usuario/${usuarioId}`;
    console.log('🔵 Usando endpoint alternativo:', endpointAlternativo);
    console.log('🔵 Datos a enviar (sin usuario):', resultado);
    return this.api.post<ResultadoSalud>(endpointAlternativo, resultado);
  }

  // 📋 Listar todos los resultados (coincide con @GetMapping en backend)
  listarResultados(): Observable<ResultadoSalud[]> {
    return this.api.get<ResultadoSalud[]>(this.endpoint);
  }

  // 📊 Buscar por ID (coincide con @GetMapping("/{id}") en backend)
  buscarPorId(id: number): Observable<ResultadoSalud> {
    return this.api.get<ResultadoSalud>(`${this.endpoint}/${id}`);
  }

  // � Obtener todos los resultados de un usuario
  obtenerResultadosPorUsuario(usuarioId: number): Observable<ResultadoSalud[]> {
    return this.api.get<ResultadoSalud[]>(`${this.endpoint}/usuario/${usuarioId}`);
  }

  // � Obtener el último resultado de un usuario
  obtenerUltimoResultado(usuarioId: number): Observable<ResultadoSalud> {
    return this.api.get<ResultadoSalud>(`${this.endpoint}/usuario/${usuarioId}/ultimo`);
  }

  // ✏️ Actualizar un resultado
  actualizarResultado(id: number, resultado: ResultadoSalud): Observable<ResultadoSalud> {
    return this.api.put<ResultadoSalud>(`${this.endpoint}/${id}`, resultado);
  }

  // 🗑️ Eliminar un resultado
  eliminarResultado(id: number): Observable<void> {
    return this.api.delete<void>(`${this.endpoint}/${id}`);
  }
}
