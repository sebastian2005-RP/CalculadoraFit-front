export interface Contacto {
  id?: number; // Opcional si tu backend genera un ID
  nombreCompleto: string;
  email: string;
  telefono: string;
  asunto: string;
  mensaje: string;
}