export interface Usuario {
  id?: number;
  nombres: string;
  apellidos: string;
  email: string;
  password?: string;
  telefono: string;
  documento: string;
  rol?: 'USER' | 'ADMIN';
  fechaRegistro?: Date | string; // 📅 Campo legacy (null en BD)
  fechaRegistroSegura?: Date | string; // 📅 Campo REAL con fechas de BD
  admin?: boolean;
  user?: boolean;
}