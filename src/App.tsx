import FiltrosBar from "./components/FiltrosBar";
import TicketCard from "./components/TicketCard";
import NuevoTicketForm from "./components/NuevoTicketForm";
import { useTickets } from "./hooks/useTickets";

/**
 * App principal:
 * - encabezado
 * - botón vaciar todo
 * - formulario
 * - filtros
 * - listado
 */
export default function App() {
  const { filtros, setFiltros, ticketsFiltrados, agregarTicket, cambiarEstado, eliminarTicket, limpiarTodo } =
    useTickets();

  return (
    <div className="min-h-screen bg-slate-50">
      <div className="max-w-5xl mx-auto p-4 space-y-4">
        <div className="flex items-end justify-between gap-3">
          <div>
            <h1 className="text-2xl font-bold">Sistema de Tickets</h1>
            <p className="text-sm text-slate-600">
              Total visibles: <b>{ticketsFiltrados.length}</b>
            </p>
          </div>

          <button
            className="border border-slate-300 rounded-lg px-3 py-2 text-sm bg-white hover:bg-slate-100"
            onClick={limpiarTodo}
            title="Borra todos los tickets y limpia localStorage"
          >
            Vaciar todo
          </button>
        </div>

        <NuevoTicketForm onAgregar={agregarTicket} />

        <FiltrosBar filtros={filtros} setFiltros={setFiltros} />

        {ticketsFiltrados.length === 0 ? (
          <div className="bg-white border border-slate-200 rounded-xl p-6 text-slate-700">
            No hay tickets aún. Creá tu primer ticket arriba.
          </div>
        ) : (
          <div className="grid gap-3">
            {ticketsFiltrados.map((t) => (
              <TicketCard key={t.id} t={t} onCambiarEstado={cambiarEstado} onEliminar={eliminarTicket} />
            ))}
          </div>
        )}
      </div>
    </div>
  );
}