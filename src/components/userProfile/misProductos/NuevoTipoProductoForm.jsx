import { motion } from "framer-motion";
import Swal from "sweetalert2";
import { useState } from "react";
import { useTipoProductoStore } from "../../../context/useTipoProductoStore.JSX";

export default function NuevoTipoProductoForm({ negocioId, onClose }) {
  const { createTipoProducto, getTiposByNegocio } = useTipoProductoStore();
  const [nombre, setNombre] = useState("");
  const [loading, setLoading] = useState(false);

  const handleGuardar = async () => {
    if (!nombre.trim()) {
      Swal.fire("Error", "Debe ingresar un nombre válido", "error");
      return;
    }
    try {
      setLoading(true);
      await createTipoProducto(nombre, negocioId);
      Swal.fire("Creado", "Tipo de producto creado correctamente", "success");
      setNombre("");
      await getTiposByNegocio(negocioId);
      onClose();
    } catch (err) {
      Swal.fire("Error", err.message || "Error al crear tipo", "error");
    } finally {
      setLoading(false);
    }
  };

  return (
    <motion.div
      initial={{ opacity: 0, scale: 0.9, y: -10 }}
      animate={{ opacity: 1, scale: 1, y: 0 }}
      exit={{ opacity: 0, scale: 0.9, y: -10 }}
      className="mt-3 border rounded-lg bg-gray-50 p-3 flex flex-col gap-2 shadow-inner"
    >
      <label className="text-xs font-semibold text-gray-700">
        Nuevo tipo de producto:
      </label>
      <input
        type="text"
        placeholder="Ej. Bebidas, Parrilladas..."
        value={nombre}
        onChange={(e) => setNombre(e.target.value)}
        className="input text-sm border-gray-300"
        disabled={loading}
      />
      <div className="flex justify-end gap-2 mt-2">
        <button
          type="button"
          onClick={onClose}
          className="btn-cancelar text-xs py-1"
          disabled={loading}
        >
          Cancelar
        </button>
        <button
          type="button"
          onClick={handleGuardar}
          className="btn text-xs py-1"
          disabled={loading}
        >
          {loading ? "Guardando..." : "Guardar"}
        </button>
      </div>
    </motion.div>
  );
}
