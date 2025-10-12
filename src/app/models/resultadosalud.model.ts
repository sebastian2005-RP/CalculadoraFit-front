import { Usuario } from './usuario.model';

export interface ResultadoSalud {
  id?: number; // lo asigna el backend
  imc: number; // índice de masa corporal
  pesoIdeal: number; // peso ideal calculado
  caloriasDiarias: number; // calorías diarias necesarias
  litrosAgua: number; // litros de agua recomendados
  diagnostico: string; // diagnóstico basado en IMC
  recomendaciones: string; // recomendaciones de salud
  fechaRegistro?: string; // fecha de registro (lo asigna el backend)
  usuario: { id: number }; // solo ID del usuario (como funciona en Postman)
}