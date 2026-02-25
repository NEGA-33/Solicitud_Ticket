import type { Filtros, Estado, Prioridad, Orden } from "../interfaces/ticket";

/**
 * Barra de filtros.
 * Filtra por prioridad, estado, rango de vencimiento y orden.
 */
export default function FiltrosBar({
  filtros,
  setFiltros,
}: {
  filtros: Filtros;
  setFiltros: (f: Filtros) => void;
}) {
  return (
    <div className="flex flex-wrap gap-3 items-end bg-white border border-slate-200 rounded-xl p-3">
      <div>
        <label htmlFor="f-prioridad" className="text-xs block mb-1 text-slate-600">
          Prioridad
        </label>
        <select
          id="f-prioridad"
          className="border border-slate-300 rounded-lg px-2 py-1 text-sm bg-white"
          value={filtros.prioridad}
          onChange={(e) =>
            setFiltros({ ...filtros, prioridad: e.target.value as "TODAS" | Prioridad })
          }
        >
          <option value="TODAS">Todas</option>
          <option value="ALTA">Alta</option>
          <option value="MEDIA">Media</option>
          <option value="BAJA">Baja</option>
        </select>
      </div>

      <div>
        <label htmlFor="f-estado" className="text-xs block mb-1 text-slate-600">
          Estado
        </label>
        <select
          id="f-estado"
          className="border border-slate-300 rounded-lg px-2 py-1 text-sm bg-white"
          value={filtros.estado}
          onChange={(e) => setFiltros({ ...filtros, estado: e.target.value as "TODOS" | Estado })}
        >
          <option value="TODOS">Todos</option>
          <option value="ABIERTO">Abierto</option>
          <option value="EN_PROCESO">En Proceso</option>
          <option value="RESUELTO">Resuelto</option>
        </select>
      </div>

      <div>
        <label htmlFor="f-desde" className="text-xs block mb-1 text-slate-600">
          Vence desde
        </label>
        <input
          id="f-desde"
          className="border border-slate-300 rounded-lg px-2 py-1 text-sm"
          type="date"
          value={filtros.desde}
          onChange={(e) => setFiltros({ ...filtros, desde: e.target.value })}
        />
      </div>

      <div>
        <label htmlFor="f-hasta" className="text-xs block mb-1 text-slate-600">
          Vence hasta
        </label>
        <input
          id="f-hasta"
          className="border border-slate-300 rounded-lg px-2 py-1 text-sm"
          type="date"
          value={filtros.hasta}
          onChange={(e) => setFiltros({ ...filtros, hasta: e.target.value })}
        />
      </div>

      <div>
        <label htmlFor="f-orden" className="text-xs block mb-1 text-slate-600">
          Ordenar
        </label>
        <select
          id="f-orden"
          className="border border-slate-300 rounded-lg px-2 py-1 text-sm bg-white"
          value={filtros.orden}
          onChange={(e) => setFiltros({ ...filtros, orden: e.target.value as Orden })}
        >
          <option value="FECHA_VENC">Fecha vencimiento</option>
          <option value="PRIORIDAD">Prioridad</option>
          <option value="CREACION">Fecha creación</option>
        </select>
      </div>

      <button
        className="ml-auto border border-slate-300 rounded-lg px-3 py-2 text-sm bg-white hover:bg-slate-50"
        onClick={() =>
          setFiltros({
            prioridad: "TODAS",
            estado: "TODOS",
            desde: "",
            hasta: "",
            orden: "FECHA_VENC",
          })
        }
      >
        Limpiar
      </button>
    </div>
  );
}