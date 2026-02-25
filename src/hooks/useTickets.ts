import { useEffect, useMemo, useState } from "react";
import type { Ticket, Filtros, Estado, Prioridad, Semaforo, Orden } from "../interfaces/ticket";

/**
 * Key para persistencia en localStorage
 */
const STORAGE_KEY = "tickets_app_data_v3";

/**
 * Configuración de negocio (ajustable)
 * - vencimientoPorPrioridad: SLA por prioridad
 * - DIAS_POR_VENCER: si faltan <= X días para vencer => AMARILLO
 * - DIAS_RECIENTE: si fue creado en <= X días => VERDE
 */
const vencimientoPorPrioridad: Record<Prioridad, number> = {
  ALTA: 5,
  MEDIA: 10,
  BAJA: 15,
};

const DIAS_POR_VENCER = 3;
const DIAS_RECIENTE = 2;

/**
 * Para ordenar por prioridad
 */
const prioridadScore: Record<Prioridad, number> = { ALTA: 3, MEDIA: 2, BAJA: 1 };

/**
 * Devuelve una fecha “normalizada” al inicio del día (00:00)
 * Esto evita errores por horas/minutos al comparar fechas.
 */
function startOfDay(d: Date) {
  return new Date(d.getFullYear(), d.getMonth(), d.getDate());
}

/**
 * Diferencia en días entre dos fechas (b - a), usando inicio del día.
 * Ejemplo:
 *  daysBetween(hoy, vencimiento) => días que faltan para vencer
 *  daysBetween(creacion, hoy) => días desde creación
 */
function daysBetween(a: Date, b: Date) {
  const ms = startOfDay(b).getTime() - startOfDay(a).getTime();
  return Math.floor(ms / (1000 * 60 * 60 * 24));
}

/**
 * Calcula el semáforo del ticket:
 * - ROJO: vencido y aún gestionable (ABIERTO o EN_PROCESO)
 * - AMARILLO: por vencer (faltan <= DIAS_POR_VENCER) y gestionable
 * - VERDE: recién creado (<= DIAS_RECIENTE días)
 * - NEUTRO: lo demás
 */
export function semaforoTicket(t: Ticket): Semaforo {
  const hoy = new Date();
  const venc = new Date(t.fechaVencimiento);
  const cre = new Date(t.fechaCreacion);

  const gestionable = t.estado === "ABIERTO" || t.estado === "EN_PROCESO";

  // ROJO si ya pasó la fecha de vencimiento y todavía está pendiente
  if (gestionable && startOfDay(venc).getTime() < startOfDay(hoy).getTime()) {
    return "ROJO";
  }

  // AMARILLO si faltan pocos días para vencer
  const diasParaVencer = daysBetween(hoy, venc);
  if (gestionable && diasParaVencer >= 0 && diasParaVencer <= DIAS_POR_VENCER) {
    return "AMARILLO";
  }

  // VERDE si es “recién ingresado”
  const diasDesdeCreacion = daysBetween(cre, hoy);
  if (diasDesdeCreacion <= DIAS_RECIENTE) {
    return "VERDE";
  }

  return "NEUTRO";
}

/**
 * Convierte semáforo a clases Tailwind para fondo/borde/texto
 */
export function claseSemaforo(s: Semaforo) {
  switch (s) {
    case "ROJO":
      return "bg-red-50 border-red-300 text-red-800";
    case "AMARILLO":
      return "bg-yellow-50 border-yellow-300 text-yellow-800";
    case "VERDE":
      return "bg-green-50 border-green-300 text-green-800";
    default:
      return "bg-white border-slate-200 text-slate-800";
  }
}

/**
 * Carga tickets desde localStorage.
 * Opción A: si no hay datos, inicia con []
 */
function loadTickets(): Ticket[] {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    return raw ? (JSON.parse(raw) as Ticket[]) : [];
  } catch {
    return [];
  }
}

/**
 * Guarda tickets en localStorage
 */
function saveTickets(tickets: Ticket[]) {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(tickets));
}

/**
 * Valida transiciones de estado:
 * ABIERTO -> EN_PROCESO
 * ABIERTO -> RESUELTO
 * EN_PROCESO -> RESUELTO
 * (sin retroceso, sin volver a ABIERTO)
 */
function transicionValida(actual: Estado, siguiente: Estado) {
  if (actual === "ABIERTO" && (siguiente === "EN_PROCESO" || siguiente === "RESUELTO")) return true;
  if (actual === "EN_PROCESO" && siguiente === "RESUELTO") return true;
  return false;
}

/**
 * Aplica filtros (prioridad, estado, rango por fecha vencimiento) y orden.
 */
function aplicarFiltros(tickets: Ticket[], f: Filtros) {
  const desde = f.desde ? new Date(f.desde + "T00:00:00") : null;
  const hasta = f.hasta ? new Date(f.hasta + "T23:59:59") : null;

  const filtrados = tickets.filter((t) => {
    if (f.prioridad !== "TODAS" && t.prioridad !== f.prioridad) return false;
    if (f.estado !== "TODOS" && t.estado !== f.estado) return false;

    const fv = new Date(t.fechaVencimiento);
    if (desde && fv < desde) return false;
    if (hasta && fv > hasta) return false;

    return true;
  });

  // Orden
  const orden: Orden = f.orden;
  filtrados.sort((a, b) => {
    if (orden === "FECHA_VENC") {
      return new Date(a.fechaVencimiento).getTime() - new Date(b.fechaVencimiento).getTime();
    }
    if (orden === "CREACION") {
      return new Date(b.fechaCreacion).getTime() - new Date(a.fechaCreacion).getTime();
    }
    // PRIORIDAD
    return prioridadScore[b.prioridad] - prioridadScore[a.prioridad];
  });

  return filtrados;
}

/**
 * Hook principal: maneja tickets + filtros + persistencia
 */
export function useTickets() {
  // Carga inicial desde localStorage (o [])
  const [tickets, setTickets] = useState<Ticket[]>(() => loadTickets());

  // Filtros iniciales
  const [filtros, setFiltros] = useState<Filtros>({
    prioridad: "TODAS",
    estado: "TODOS",
    desde: "",
    hasta: "",
    orden: "FECHA_VENC",
  });

  /**
   * Cada vez que tickets cambia, persistimos
   */
  useEffect(() => {
    saveTickets(tickets);
  }, [tickets]);

  /**
   * Lista filtrada/ordenada derivada
   */
  const ticketsFiltrados = useMemo(() => aplicarFiltros(tickets, filtros), [tickets, filtros]);

  /**
   * Agregar ticket:
   * - fechaCreacion ya la define el usuario (viene como ISO)
   * - fechaVencimiento se calcula automáticamente según prioridad
   */
  const agregarTicket = (data: Omit<Ticket, "id" | "fechaVencimiento">) => {
    const cre = new Date(data.fechaCreacion);

    // Creamos vencimiento basado en prioridad
    const venc = new Date(cre);
    venc.setDate(venc.getDate() + vencimientoPorPrioridad[data.prioridad]);

    // fin del día para evitar problemas por horas
    venc.setHours(23, 59, 59, 999);

    const nuevo: Ticket = {
      ...data,
      id: crypto.randomUUID(),
      fechaVencimiento: venc.toISOString(),
    };

    setTickets((prev) => [nuevo, ...prev]);
  };

  /**
   * Cambiar estado:
   * - Si ya es RESUELTO, no cambia
   * - Solo transiciones válidas
   * - Registra fechaUltimoCambioEstado cuando cambia a EN_PROCESO/RESUELTO
   */
  const cambiarEstado = (id: string, nuevo: Estado) => {
    setTickets((prev) =>
      prev.map((t) => {
        if (t.id !== id) return t;

        // Bloqueo total si ya está RESUELTO
        if (t.estado === "RESUELTO") return t;

        // No permitir transiciones inválidas (ej: EN_PROCESO -> ABIERTO)
        if (!transicionValida(t.estado, nuevo)) return t;

        return {
          ...t,
          estado: nuevo,
          fechaUltimoCambioEstado: new Date().toISOString(),
        };
      })
    );
  };

  /**
   * Eliminar ticket
   */
  const eliminarTicket = (id: string) => {
    setTickets((prev) => prev.filter((t) => t.id !== id));
  };

  /**
   * Limpia todo:
   * - borra localStorage
   * - deja el estado vacío
   */
  const limpiarTodo = () => {
    localStorage.removeItem(STORAGE_KEY);
    setTickets([]);
  };

  return {
    filtros,
    setFiltros,
    ticketsFiltrados,
    agregarTicket,
    cambiarEstado,
    eliminarTicket,
    limpiarTodo,
  };
}