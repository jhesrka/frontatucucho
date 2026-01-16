import { useEffect, useState } from "react";

import Swal from "sweetalert2";
import { useCategorieStore } from "../../../context/admin/categorie";
import { FiEdit2, FiTrash2 } from "react-icons/fi";
import { CreatingPostAnimated } from "../../../utils";

const CategoriasNegocios = () => {
  const {
    categorias,
    getAllCategorias,
    createCategoria,
    updateCategoria,
    deleteCategoria,
    createStatus,
    updateStatus,
    deleteStatus,
    errorCategorias,
    loadingCategorias,
  } = useCategorieStore();

  const [nombre, setNombre] = useState("");
  const [icono, setIcono] = useState("");
  const [editandoId, setEditandoId] = useState(null);
  const [soloComision, setSoloComision] = useState(false);

  useEffect(() => {
    getAllCategorias();
  }, []);

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!nombre.trim() || !icono.trim()) {
      return Swal.fire(
        "Campos requeridos",
        "Completa todos los campos",
        "warning"
      );
    }

    try {
      if (editandoId) {
        await updateCategoria(editandoId, {
          name: nombre.trim(),
          icon: icono.trim(),
          soloComision,
        });
        Swal.fire(
          "Actualizado",
          "Categoría actualizada correctamente",
          "success"
        );
        setEditandoId(null);
      } else {
        await createCategoria({
          name: nombre.trim(),
          icon: icono.trim(),
          soloComision,
        });
        Swal.fire("Creado", "Categoría registrada correctamente", "success");
      }

      setNombre("");
      setIcono("");
      setSoloComision(false);
    } catch (error) {
      Swal.fire("Error", error || "No se pudo procesar la solicitud", "error");
    }
  };

  const handleDelete = (id) => {
    Swal.fire({
      title: "¿Eliminar categoría?",
      text: "Esta acción no se puede deshacer",
      icon: "warning",
      showCancelButton: true,
      confirmButtonColor: "#DC2727",
      cancelButtonColor: "#6c757d",
      confirmButtonText: "Sí, eliminar",
    }).then((result) => {
      if (result.isConfirmed) {
        deleteCategoria(id)
          .then(() => Swal.fire("Eliminado", "Categoría eliminada", "success"))
          .catch((err) =>
            Swal.fire("Error", err || "No se pudo eliminar", "error")
          );
      }
    });
  };

  const cargarEnFormulario = (cat) => {
    setEditandoId(cat.id);
    setNombre(cat.nombre);
    setIcono(cat.icono);
    setSoloComision(!!cat.soloComision);
  };

  const cancelarEdicion = () => {
    setEditandoId(null);
    setNombre("");
    setIcono("");
  };

  return (
    <div className="p-3 max-w-3xl md:min-w-full md:p-4 mx-auto bg-[#2D0C51] rounded-xl shadow-md">
      <h2 className="text-3xl font-semibold mb-6 text-center text-white">
        Gestión de Categorías de Negocio
      </h2>

      <form
        onSubmit={handleSubmit}
        className="bg-gray-50 p-4 rounded-md border space-y-4 mb-6 max-w-3xl mx-auto"
      >
        <div>
          <label className="block text-gray-700 font-medium mb-1">Nombre</label>
          <input
            type="text"
            placeholder="Ej: Cafetería"
            value={nombre}
            onChange={(e) => setNombre(e.target.value)}
            className="w-full border border-gray-300 rounded px-3 py-2 text-blue-950"
          />
        </div>

        <div>
          <label className="block text-gray-700 font-medium mb-1">Icono</label>
          <input
            type="text"
            placeholder="Ej: FaCoffee"
            value={icono}
            onChange={(e) => setIcono(e.target.value)}
            className="w-full border border-gray-300 rounded px-3 py-2 text-blue-950"
          />
        </div>

        <div className="flex items-center gap-2">
          <input
            type="checkbox"
            id="soloComision"
            checked={soloComision}
            onChange={(e) => setSoloComision(e.target.checked)}
            className="w-5 h-5"
          />
          <label htmlFor="soloComision" className="text-gray-700">
            ¿Solo permite modelo de monetización COMISIÓN?
          </label>
        </div>

        <div className="flex gap-3">
          <button
            type="submit"
            disabled={createStatus === "pending" || updateStatus === "pending"}
            className={`mx-auto btn ${
              editandoId
                ? "bg-green-700 hover:bg-green-800"
                : "bg-blue-950 hover:bg-blue-900"
            } text-white px-6 py-2 rounded transition`}
          >
            {editandoId
              ? updateStatus === "pending"
                ? "Actualizando..."
                : "Actualizar"
              : createStatus === "pending"
              ? "Creando..."
              : "Crear"}
          </button>

          {editandoId && (
            <button
              type="button"
              onClick={cancelarEdicion}
              className="btn-cancelar"
            >
              Cancelar
            </button>
          )}
        </div>
      </form>

      {errorCategorias && (
        <p className="text-red-600 text-center mb-4">{errorCategorias}</p>
      )}
      {loadingCategorias && (
        <CreatingPostAnimated
          message="Cargando Categorias....."
          textColor="text-white"
        />
      )}
      <div className=" grid grid-cols-1 md:grid-cols-3 gap-6">
        {categorias.map((cat) => (
          <div
            key={cat.id}
            className="flex justify-between items-center bg-gray-100 p-5 rounded shadow-sm gap-1"
          >
            <div className=" flex flex-col gap-3 md:flex justify-between items-center">
              <p className="font-semibold text-gray-800 text-center">
                {cat.nombre}
              </p>
              <p className="text-5xl text-gray-500 text-center">{cat.icono}</p>
              {cat.soloComision && (
                <span className="text-xs text-red-600 font-semibold mt-1 text-center">
                 CATEGORIA SOLO POR  COMISIÓN
                </span>
              )}
            </div>

            <div className="flex gap-2 items-center">
              <button
                onClick={() => cargarEnFormulario(cat)}
                className="flex justify-center items-center gap-3 font-bold px-4 py-2 bg-blue-950 hover:bg-blue-900 text-white rounded-lg shadow transition disabled:opacity-50"
                title="Editar"
              >
                <FiEdit2 size={18} />
              </button>
              <button
                onClick={() => handleDelete(cat.id)}
                disabled={deleteStatus === "pending"}
                className="flex justify-center items-center gap-3 font-bold px-4 py-2 bg-red-600 hover:bg-red-700 text-white rounded-lg shadow transition disabled:opacity-50"
                title="Eliminar"
              >
                <FiTrash2 size={18} />
              </button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};

export default CategoriasNegocios;
