import { useEffect, useRef, useState } from "react";
import Swal from "sweetalert2";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import {
  FiTrash2,
  FiEdit2,
  FiCheckCircle,
  FiClock,
  FiImage,
  FiXCircle,
} from "react-icons/fi";
import { useLocation, useNavigate, useParams } from "react-router-dom";
import { FaArrowLeft } from "react-icons/fa";

import {
  crearProductoSchema,
  editarProductoSchema,
} from "../../validations/producto.schema";
import Spinner from "../../utils/Spinner";
import CreatingPostAnimated from "../../utils/CreatingPostAnimated";
import { useProductoStore } from "../../context/useProducto";
import { useTipoProductoStore } from "../../context/useTipoProductoStore.JSX";
import { useNegocio } from "../../context/useNegocio"; // Import useNegocio
import NuevoTipoProductoForm from "./misProductos/NuevoTipoProductoForm";

function UserMisProductos() {
  const { id } = useParams(); // Get ID from URL
  const location = useLocation();
  const navigate = useNavigate();

  // Prefer params ID, fallback to state (though params should always exist in this route)
  const negocioId = id || location.state?.negocioId;

  const { negocios, getNegociosByUser } = useNegocio();
  const user = JSON.parse(localStorage.getItem("user"));
  const userId = user?.id;

  // Find business details if not passed in state
  const currentNegocio = negocios.find(n => n.id === negocioId);
  const modeloMonetizacion = location.state?.modeloMonetizacion || currentNegocio?.modeloMonetizacion;

  useEffect(() => {
    // If we don't have the business loaded (reloaded page), fetch user businesses
    if (!currentNegocio && userId) {
      getNegociosByUser(userId);
    }
  }, [userId, currentNegocio]);

  const {
    productos,
    getProductosByNegocio,
    createProducto,
    updateProducto,
    deleteProducto,
    createStatus,
    updateStatus,
    deleteStatus,
    toggleDisponible,
    loading,
    loadingProductos, // Assuming this exists or using 'loading'
    error,
  } = useProductoStore();

  const { tipos, getTiposByNegocio } = useTipoProductoStore();

  const formRef = useRef(null);
  const [editId, setEditId] = useState(null);
  const [previewImage, setPreviewImage] = useState(null);
  const [estadoLoadingId, setEstadoLoadingId] = useState(null);
  const [showNuevoTipo, setShowNuevoTipo] = useState(false);

  const {
    register,
    handleSubmit,
    setValue,
    reset,
    formState: { errors },
  } = useForm({
    resolver: zodResolver(editId ? editarProductoSchema : crearProductoSchema),
  });

  const isLoading = createStatus === "pending" || updateStatus === "pending";

  useEffect(() => {
    if (negocioId) {
      getProductosByNegocio(negocioId);
      getTiposByNegocio(negocioId);
    }
  }, [negocioId]);

  useEffect(() => {
    if (modeloMonetizacion !== "COMISION") {
      setValue("precioParaApp", undefined);
    }
  }, [modeloMonetizacion, setValue]);

  useEffect(() => {
    if (error) Swal.fire("Error", error, "error");
  }, [error]);

  const onSubmit = async (formData) => {
    const data = new FormData();
    data.append("nombre", formData.nombre);
    data.append("descripcion", formData.descripcion);
    data.append("negocioId", negocioId);
    data.append("modeloMonetizacion", modeloMonetizacion);

    if (formData.precio !== undefined && formData.precio !== "") {
      data.append("precio", Number(formData.precio));
    }

    if (modeloMonetizacion === "COMISION") {
      if (
        !formData.precioParaApp ||
        Number(formData.precioParaApp) >= Number(formData.precio)
      ) {
        Swal.fire(
          "Error",
          "El precio para la app debe ser menor que el precio normal",
          "error"
        );
        return;
      }
      data.append("precioParaApp", formData.precioParaApp);
    }

    if (!formData.tipoId || formData.tipoId === "crear-nuevo") {
      Swal.fire("Error", "Debe seleccionar un tipo de producto válido", "error");
      return;
    }

    data.append("tipoId", formData.tipoId);

    if (!editId && !(formData.imagen instanceof File)) {
      Swal.fire("Error", "Debes seleccionar una imagen para el producto", "error");
      return;
    }

    if (formData.imagen instanceof File) {
      data.append("imagen", formData.imagen);
    }

    try {
      if (editId) {
        await updateProducto(editId, data);
        Swal.fire("Actualizado", "Producto actualizado correctamente", "success");
        setEditId(null);
      } else {
        await createProducto(data);
        Swal.fire("Creado", "Producto creado correctamente", "success");
      }

      reset({
        nombre: "",
        descripcion: "",
        precio: "",
        imagen: null,
        precioParaApp: "",
        tipoId: "",
      });
      setPreviewImage(null);
      getProductosByNegocio(negocioId);
    } catch (error) {
      Swal.fire("Error", error.message || "Error inesperado", "error");
    }
  };

  const handleEdit = (producto) => {
    reset({
      nombre: producto.nombre,
      descripcion: producto.descripcion,
      precio: producto.precio,
      precioParaApp: producto.precioParaApp,
      tipoId: producto.tipo?.id ?? "",
    });
    setEditId(producto.id);
    setPreviewImage(producto.imagen);
    formRef.current?.scrollIntoView({ behavior: "smooth" });
  };

  const handleCancel = () => {
    reset({
      nombre: "",
      descripcion: "",
      precio: undefined,
      precioParaApp: undefined,
      tipoId: "",
      imagen: null,
    });
    setPreviewImage(null);
    setEditId(null);
  };

  const handleDelete = async (id) => {
    const confirm = await Swal.fire({
      title: "¿Eliminar producto?",
      text: "Esta acción no se puede deshacer.",
      icon: "warning",
      showCancelButton: true,
      confirmButtonText: "Sí, eliminar",
    });

    if (confirm.isConfirmed) {
      try {
        await deleteProducto(id);
        Swal.fire("Eliminado", "Producto eliminado correctamente", "success");
        getProductosByNegocio(negocioId);
      } catch (error) {
        Swal.fire("Error", error.message || "Error inesperado", "error");
      }
    }
  };

  return (
    <div className="bg-gray-50">
      <div className="px-2 py-4 max-w-5xl mx-auto">
        {/* BOTÓN VOLVER */}
        <div className="flex w-full justify-end px-4">
          <button
            type="button"
            onClick={() => navigate("/mi-negocio")}
            className="flex items-center mb-4 text-blue-600 hover:text-blue-800"
          >
            <FaArrowLeft className="mr-2" /> Volver
          </button>
        </div>

        {/* TÍTULO */}
        <h2 className="text-2xl text-center font-bold mb-8 text-gray-800">
          {editId ? (
            <>
              <FiEdit2 className="inline mr-2 text-cyan-500" /> Editar Producto
            </>
          ) : (
            <>
              <FiCheckCircle className="inline mr-2 text-green-600" /> Crear
              Producto
            </>
          )}
        </h2>

        {/* FORMULARIO */}
        <form
          ref={formRef}
          onSubmit={handleSubmit(onSubmit)}
          className="grid grid-cols-1 md:grid-cols-2 gap-6 bg-white px-3 py-6 rounded-2xl border border-gray-200 mb-6"
        >
          {/* NOMBRE */}
          <div className="col-span-2 md:col-span-1 flex flex-col items-center">
            <input
              type="text"
              {...register("nombre")}
              placeholder="Nombre del producto"
              disabled={isLoading}
              className={`input text-center ${errors.nombre ? "border-red-500" : "border-gray-300"
                }`}
            />
            {errors.nombre && (
              <p className="text-red-500 text-sm mt-1">
                {errors.nombre.message}
              </p>
            )}
          </div>

          {/* TIPO PRODUCTO */}
          <div className="col-span-2 md:col-span-1 flex flex-col">
            <label className="text-xs font-bold text-center">
              Tipo de Producto
            </label>

            <select
              {...register("tipoId")}
              className={`select-floating ${errors.tipoId ? "border-red-500" : "border-gray-300"
                }`}
              disabled={isLoading}
              onChange={(e) => {
                const value = e.target.value;
                if (value === "crear-nuevo") {
                  setShowNuevoTipo(true);
                  setValue("tipoId", "");
                } else {
                  setShowNuevoTipo(false);
                  setValue("tipoId", value);
                }
              }}
            >
              <option value="">Seleccione un tipo</option>
              {tipos.map((tipo) => (
                <option key={tipo.id} value={tipo.id}>
                  {tipo.nombre}
                </option>
              ))}
              <option value="crear-nuevo">➕ Crear nuevo tipo</option>
            </select>

            {errors.tipoId && (
              <p className="text-red-500 text-sm mt-1">
                {errors.tipoId.message}
              </p>
            )}

            {/* ✅ FORMULARIO DE NUEVO TIPO */}
            {showNuevoTipo && (
              <NuevoTipoProductoForm
                negocioId={negocioId}
                onClose={() => setShowNuevoTipo(false)}
              />
            )}
          </div>

          {/* PRECIOS */}
          <div className="col-span-2 md:col-span-1 flex flex-col items-center">
            <input
              type="number"
              step="0.01"
              {...register("precio")}
              placeholder="Precio"
              className={`input ${errors.precio ? "border-red-500" : "border-gray-300"
                }`}
              disabled={isLoading}
            />
            {errors.precio && (
              <p className="text-red-500 text-sm mt-1">
                {errors.precio.message}
              </p>
            )}
          </div>

          {modeloMonetizacion === "COMISION" && (
            <div className="col-span-2 md:col-span-1 flex flex-col">
              <input
                placeholder="Precio para la App"
                type="number"
                step="0.01"
                min="0"
                {...register("precioParaApp")}
                className={`input ${errors.precioParaApp ? "border-red-500" : "border-gray-300"
                  }`}
                disabled={isLoading}
              />
              {errors.precioParaApp && (
                <p className="text-red-500 text-sm mt-1">
                  {errors.precioParaApp.message}
                </p>
              )}
            </div>
          )}

          {/* DESCRIPCIÓN */}
          <div className="col-span-2 flex flex-col items-center">
            <textarea
              {...register("descripcion")}
              placeholder="Describe el producto. Ej: Hamburguesa con papas y bebida incluida"
              className={`input ${errors.descripcion ? "border-red-500" : "border-gray-300"
                }`}
              rows={4}
              disabled={isLoading}
            />
            {errors.descripcion && (
              <p className="text-red-500 text-sm mt-1">
                {errors.descripcion.message}
              </p>
            )}
          </div>

          {/* IMAGEN */}
          <div className="col-span-2 flex flex-col items-center gap-3">
            <label
              htmlFor="imagen"
              className="cursor-pointer border-2 border-dashed border-gray-300 rounded-lg w-full max-w-sm aspect-square flex justify-center items-center overflow-hidden p-1 hover:border-blue-950 transition"
              title="Subir imagen del producto"
            >
              {previewImage ? (
                <img
                  src={previewImage}
                  alt="Preview"
                  className="w-full aspect-square object-cover rounded-lg"
                />
              ) : (
                <span className="text-gray-400 flex flex-col items-center gap-2 text-center text-sm">
                  <FiImage size={24} />
                  + Imagen del producto <br /> Relación 1:1 <br /> Sugerido:
                  1080 × 1080 px
                </span>
              )}
            </label>

            <input
              id="imagen"
              type="file"
              accept="image/*"
              className="hidden"
              {...register("imagen")}
              onChange={(e) => {
                const file = e.target.files?.[0];
                if (file) {
                  const reader = new FileReader();
                  reader.onload = () => setPreviewImage(reader.result);
                  reader.readAsDataURL(file);
                  setValue("imagen", file);
                }
              }}
            />
            {errors.imagen && (
              <p className="text-red-500 text-sm mt-1">
                {errors.imagen.message}
              </p>
            )}
          </div>

          {/* BOTONES */}
          <div className="col-span-2 flex justify-end gap-4">
            <button
              type="submit"
              disabled={isLoading}
              className="btn flex justify-center items-center gap-3"
            >
              {isLoading ? (
                <>
                  <FiCheckCircle className="animate-spin" /> Guardando...
                </>
              ) : (
                <>
                  <FiCheckCircle />
                  {editId ? "Actualizar" : "Crear"}
                </>
              )}
            </button>

            <button type="button" onClick={handleCancel} className="btn-cancelar">
              <FiXCircle /> Cancelar
            </button>
          </div>
        </form>

        {/* LISTA DE PRODUCTOS */}
        <h3 className="text-2xl font-bold mb-4">Productos</h3>

        {loading ? (
          <CreatingPostAnimated message="Cargando productos..." />
        ) : (
          <div className="grid md:grid-cols-2 gap-6">
            {productos.map((p) => (
              <div key={p.id} className="bg-white p-4 rounded-2xl shadow border">
                <img
                  src={p.imagen}
                  alt={p.nombre}
                  className="w-full h-40 object-cover rounded-xl mb-2"
                />
                <div className="flex justify-between">
                  <h4 className="font-semibold text-lg">{p.nombre}</h4>
                  <span
                    className={`flex items-center gap-1 text-sm px-2 py-1 rounded-lg font-bold ${p.statusProducto === "ACTIVO"
                        ? "bg-green-500 text-white"
                        : "bg-yellow-500 text-white"
                      }`}
                  >
                    {p.statusProducto === "ACTIVO" ? (
                      <FiCheckCircle />
                    ) : (
                      <FiClock />
                    )}
                    {p.statusProducto}
                  </span>
                </div>

                <p className="text-gray-600 text-sm">{p.descripcion}</p>
                <p className="text-gray-700 text-sm">💵 ${p.precio}</p>
                {p.precioParaApp && (
                  <p className="text-gray-500 text-sm">
                    📱 Precio App: ${p.precioParaApp}
                  </p>
                )}
                <p className="text-gray-500 text-sm">
                  📦 Tipo: {p.tipo?.nombre || "—"}
                </p>

                {/* ACCIONES */}
                <div className="flex items-center justify-between mt-4">
                  <div className="flex items-center gap-3">
                    <span className="text-sm text-gray-600">
                      {p.disponible ? "Disponible" : "No disponible"}
                    </span>
                    <button
                      onClick={async () => {
                        const nuevoEstado = !p.disponible;
                        setEstadoLoadingId(p.id);
                        try {
                          await toggleDisponible(p.id, nuevoEstado);
                          Swal.fire(
                            "Actualizado",
                            `Producto ${nuevoEstado ? "disponible" : "no disponible"
                            }`,
                            "success"
                          );
                        } catch (error) {
                          Swal.fire("Error", error.message, "error");
                        } finally {
                          setEstadoLoadingId(null);
                        }
                      }}
                      className={`relative w-11 h-6 rounded-full transition-colors duration-300 ${p.disponible ? "bg-green-500" : "bg-gray-300"
                        }`}
                    >
                      {estadoLoadingId === p.id ? (
                        <div className="absolute inset-0 flex items-center justify-center">
                          <Spinner />
                        </div>
                      ) : (
                        <span
                          className={`absolute top-0.5 left-0.5 w-5 h-5 rounded-full bg-white shadow transform transition-transform duration-300 ${p.disponible ? "translate-x-5" : "translate-x-0"
                            }`}
                        ></span>
                      )}
                    </button>
                  </div>

                  <div className="flex gap-2">
                    <button
                      className="btn"
                      onClick={() => handleEdit(p)}
                      disabled={isLoading}
                      title="Editar"
                    >
                      <FiEdit2 />
                    </button>
                    <button
                      className="btn-eliminar"
                      onClick={() => handleDelete(p.id)}
                      disabled={deleteStatus === "pending"}
                      title="Eliminar"
                    >
                      {deleteStatus === "pending" ? <Spinner /> : <FiTrash2 />}
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}

export default UserMisProductos;
