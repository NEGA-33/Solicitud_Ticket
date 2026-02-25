/**
 * Tipos base del sistema
 * Esto permite tener autocompletado y evitar errores.
 */

export type Estado = "ABIERTO" | "EN_PROCESO" | "RESUELTO";
export type Prioridad = "ALTA" | "MEDIA" | "BAJA";

/**
 * Orden de visualización en la lista.
 */
export type Orden = "FECHA_VENC" | "PRIORIDAD" | "CREACION";

/**
 * Semáforo para representar urgencia.
 */
export type Semaforo = "ROJO" | "AMARILLO" | "VERDE" | "NEUTRO";

/**
 * Ticket principal.
 * Las fechas se guardan como ISO string para localStorage y consistencia.
 */
export interface Ticket {
  id: string;
  titulo: string;
  descripcion: string;

  fechaCreacion: string; // ISO
  fechaVencimiento: string; // ISO

  prioridad: Prioridad;
  estado: Estado;

  responsable: string;

  // Solo se llena cuando pasa a EN_PROCESO o RESUELTO
  fechaUltimoCambioEstado?: string; // ISO
}

/**
 * Filtros de búsqueda
 */
export interface Filtros {
  prioridad: "TODAS" | Prioridad;
  estado: "TODOS" | Estado;

  // rango por fecha de vencimiento (YYYY-MM-DD)
  desde: string;
  hasta: string;

  orden: Orden;
}