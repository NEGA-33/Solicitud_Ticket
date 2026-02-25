import type { Ticket, Estado, Semaforo } from "../interfaces/ticket";
import { claseSemaforo, semaforoTicket } from "../hooks/useTickets";

/**
 * Mapa de presentación del semáforo.
 * OJO: esto es SOLO UI, la lógica sigue usando ROJO/AMARILLO/VERDE/NEUTRO
 */
const textoSemaforo: Record<Semaforo, string> = {
  ROJO: "VENCIDO",
  AMARILLO: "POR VENCER",
  VERDE: "RECIÉN INGRESADO",
  NEUTRO: "NEUTRO",
};

/**
 * Card visual de cada ticket.
 * - Respeta reglas de negocio
 * - Bloquea edición cuando corresponde
 * - Muestra semáforo con texto amigable
 */
export default function TicketCard({
  t,
  onCambiarEstado,
  onEliminar,
}: {
  t: Ticket;
  onCambiarEstado: (id: string, nuevo: Estado) => void;
  onEliminar: (id: string) => void;
}) {
  // Calculamos el semáforo según fechas y reglas
  const s = semaforoTicket(t);

  /**
   * Reglas de edición de estado:
   * - ABIERTO: puede pasar a EN_PROCESO o RESUELTO
   * - EN_PROCESO: solo puede pasar a RESUELTO
   * - RESUELTO: no se puede modificar
   */
  const deshabilitarEstado = t.estado === "RESUELTO";

  return (
    <div className={`border rounded-xl p-4 ${claseSemaforo(s)}`}>
      {/* Encabezado */}
      <div className="flex items-start justify-between gap-3">
        <div>
          <h3 className="font-semibold">{t.titulo}</h3>
          <p className="text-sm mt-2 opacity-90">{t.descripcion}</p>
        </div>

        {/* Badge del semáforo */}
        <span className="text-xs font-semibold px-2 py-1 rounded-full border border-current/30">
          {textoSemaforo[s]}
        </span>
      </div>

      {/* Información del ticket */}
      <div className="text-xs mt-3 flex flex-wrap gap-3 opacity-80">
        <span>Prioridad: {t.prioridad}</span>
        <span>Estado: {t.estado}</span>
        <span>Creado: {new Date(t.fechaCreacion).toLocaleDateString()}</span>
        <span>Vence: {new Date(t.fechaVencimiento).toLocaleDateString()}</span>
        <span>Resp.: {t.responsable}</span>
      </div>

      {/* Acciones */}
      <div className="mt-3 flex flex-wrap gap-2">
        <select
          aria-label="Cambiar estado del ticket"
          className="border border-slate-300 rounded-lg px-2 py-1 text-sm bg-white disabled:opacity-60"
          value={t.estado}
          onChange={(e) => onCambiarEstado(t.id, e.target.value as Estado)}
          disabled={deshabilitarEstado}
        >
          {/* No se permite volver a ABIERTO */}
          <option value="ABIERTO" disabled>
            Abierto
          </option>

          {/* EN_PROCESO solo si actualmente está ABIERTO */}
          <option value="EN_PROCESO" disabled={t.estado !== "ABIERTO"}>
            En Proceso
          </option>

          {/* RESUELTO siempre disponible si no está resuelto */}
          <option value="RESUELTO">Resuelto</option>
        </select>

        <button
          className="border border-slate-300 rounded-lg px-3 py-1 text-sm bg-white hover:bg-slate-50"
          onClick={() => onEliminar(t.id)}
        >
          Eliminar
        </button>
      </div>

      {/* Auditoría */}
      {t.fechaUltimoCambioEstado && (
        <p className="text-[11px] mt-2 opacity-70">
          Último cambio de estado:{" "}
          {new Date(t.fechaUltimoCambioEstado).toLocaleString()}
        </p>
      )}
    </div>
  );
}