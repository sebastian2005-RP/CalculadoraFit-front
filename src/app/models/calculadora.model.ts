export interface Calculadora {
  id?: number; // lo asigna el backend
  genero: string;
  edad: number;
  peso: number;
  altura: number; // en cm
  nivelActividad: string;
  objetivoSalud: string;
  circunferenciaCintura?: number; // opcional
  enfermedades?: string; // campo que se guarda en BD (puede contener enfermedad seleccionada u "otra")
  horasSueno?: number; // Horas de sueño por noche
  usuario: {
    id: number; // para asociar con el usuario logueado
  };
}