import { useState } from "react";
import type { Estado, Prioridad, Ticket } from "../interfaces/ticket";

/**
 * Formulario: ahora permite que el usuario defina la FECHA DE CREACIÓN.
 * La fecha de vencimiento NO la define el usuario: la calcula el sistema por prioridad.
 */
export default function NuevoTicketForm({
  onAgregar,
}: {
  onAgregar: (data: Omit<Ticket, "id" | "fechaVencimiento">) => void;
}) {
  const [titulo, setTitulo] = useState("");
  const [descripcion, setDescripcion] = useState("");
  const [responsable, setResponsable] = useState("");
  const [prioridad, setPrioridad] = useState<Prioridad>("MEDIA");

  // Fecha de creación (YYYY-MM-DD). Por defecto hoy.
  const hoyStr = new Date().toISOString().slice(0, 10);
  const [fechaCreacion, setFechaCreacion] = useState<string>(hoyStr);

  const [error, setError] = useState("");

  const limpiar = () => {
    setTitulo("");
    setDescripcion("");
    setResponsable("");
    setPrioridad("MEDIA");
    setFechaCreacion(hoyStr);
    setError("");
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();

    if (!titulo.trim()) return setError("El título es obligatorio.");
    if (!descripcion.trim()) return setError("La descripción es obligatoria.");
    if (!responsable.trim()) return setError("El responsable es obligatorio.");
    if (!fechaCreacion) return setError("La fecha de creación es obligatoria.");

    setError("");

    const estado: Estado = "ABIERTO";

    onAgregar({
      titulo: titulo.trim(),
      descripcion: descripcion.trim(),
      responsable: responsable.trim(),
      prioridad,
      estado,
      // Guardamos creación como ISO (inicio de día)
      fechaCreacion: new Date(fechaCreacion + "T00:00:00").toISOString(),
    });

    limpiar();
  };

  return (
    <form onSubmit={handleSubmit} className="bg-white border border-slate-200 rounded-xl p-4 space-y-3">
      <div className="flex items-center justify-between gap-3">
        <h2 className="text-lg font-semibold">Nuevo ticket</h2>
        <button
          type="button"
          onClick={limpiar}
          className="text-sm border border-slate-300 rounded-lg px-3 py-2 hover:bg-slate-50"
        >
          Limpiar
        </button>
      </div>

      {error && (
        <div className="text-sm text-red-700 bg-red-50 border border-red-200 rounded-lg p-2">{error}</div>
      )}

      <div className="grid md:grid-cols-2 gap-3">
        <div>
          <label htmlFor="t-titulo" className="text-xs text-slate-600 block mb-1">
            Título
          </label>
          <input
            id="t-titulo"
            className="w-full border border-slate-300 rounded-lg px-3 py-2 text-sm"
            value={titulo}
            onChange={(e) => setTitulo(e.target.value)}
            placeholder="Ej: Impresora no imprime"
          />
        </div>

        <div>
          <label htmlFor="t-responsable" className="text-xs text-slate-600 block mb-1">
            Responsable
          </label>
          <input
            id="t-responsable"
            className="w-full border border-slate-300 rounded-lg px-3 py-2 text-sm"
            value={responsable}
            onChange={(e) => setResponsable(e.target.value)}
            placeholder="Ej: Soporte TI"
          />
        </div>

        <div>
          <label htmlFor="t-prioridad" className="text-xs text-slate-600 block mb-1">
            Prioridad
          </label>
          <select
            id="t-prioridad"
            className="w-full border border-slate-300 rounded-lg px-3 py-2 text-sm bg-white"
            value={prioridad}
            onChange={(e) => setPrioridad(e.target.value as Prioridad)}
          >
            <option value="ALTA">Alta</option>
            <option value="MEDIA">Media</option>
            <option value="BAJA">Baja</option>
          </select>
        </div>

        <div>
          <label htmlFor="t-fechaCreacion" className="text-xs text-slate-600 block mb-1">
            Fecha de creación
          </label>
          <input
            id="t-fechaCreacion"
            type="date"
            className="w-full border border-slate-300 rounded-lg px-3 py-2 text-sm"
            value={fechaCreacion}
            onChange={(e) => setFechaCreacion(e.target.value)}
          />
        </div>

        <div className="md:col-span-2">
          <label htmlFor="t-desc" className="text-xs text-slate-600 block mb-1">
            Descripción
          </label>
          <textarea
            id="t-desc"
            className="w-full border border-slate-300 rounded-lg px-3 py-2 text-sm"
            rows={3}
            value={descripcion}
            onChange={(e) => setDescripcion(e.target.value)}
            placeholder="Describe el problema o requerimiento..."
          />
        </div>
      </div>

      <button
        type="submit"
        className="w-full md:w-auto bg-slate-900 text-white rounded-lg px-4 py-2 text-sm hover:bg-slate-800"
      >
        Crear ticket
      </button>
    </form>
  );
}