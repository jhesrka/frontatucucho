import { useEffect, useRef, useState } from "react";
import Swal from "sweetalert2";
import dayjs from "dayjs";
import { useNegocio } from "../../context/useNegocio";
import { useCategorieUserStore } from "../../context/CategorieUser";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import {
  crearNegocioSchema,
  editarNegocioSchema,
} from "../../validations/negocio.schema";
import {
  FiTrash2,
  FiEdit2,
  FiCheckCircle,
  FiXCircle,
  FiImage,
  FiClock,
  FiToggleLeft,
  FiToggleRight,
} from "react-icons/fi";
import { capitalize, CreatingPostAnimated } from "../../utils";
import NoNegocios from "./miNegocio/NoNegocios";
import { useNavigate } from "react-router";
import NegocioUbicacionPicker from "./miNegocio/NegocioUbicacionPicker";

function UserMiNegocio() {
  const {
    negocios,
    loading,
    error,
    getNegociosByUser,
    createNegocio,
    updateNegocio,
    deleteNegocio,
    toggleAbiertoCerrado,
    toggleStatus,
    createStatus,
    updateStatus,
    deleteStatus,
  } = useNegocio();
  const navigate = useNavigate();

  const formRef = useRef(null);
  const { categorias, loadingCategorias, errorCategorias, getAllCategorias } =
    useCategorieUserStore();
  const [mostrarTodo, setMostrarTodo] = useState(false);

  const user = JSON.parse(localStorage.getItem("user"));
  const userId = user?.id;

  const [editId, setEditId] = useState(null);
  const [previewImage, setPreviewImage] = useState(null);
  const isLoading = createStatus === "pending" || updateStatus === "pending";

  // ⬇️ NUEVO: estado para ubicación y dirección
  const [latlng, setLatlng] = useState({ lat: null, lng: null });
  const [direccionTexto, setDireccionTexto] = useState("");
  const statusColors = {
    ACTIVO: "bg-green-500 text-white",
    PENDIENTE: "bg-yellow-500 text-white",
    SUSPENDIDO: "bg-gray-500 text-white",
    BLOQUEADO: "bg-red-500 text-white",
  };

  const statusIcons = {
    ACTIVO: <FiCheckCircle className="text-white" />,
    PENDIENTE: <FiClock className="text-white" />,
    SUSPENDIDO: <FiXCircle className="text-white" />,
    BLOQUEADO: <FiXCircle className="text-white" />,
  };
  const {
    register,
    handleSubmit,
    setValue,
    reset,
    formState: { errors },
  } = useForm({
    resolver: zodResolver(editId ? editarNegocioSchema : crearNegocioSchema),
  });

  useEffect(() => {
    if (userId) {
      getNegociosByUser(userId);
      getAllCategorias();
    }
  }, [userId]);

  useEffect(() => {
    if (error) Swal.fire("Error", error, "error");
  }, [error]);

  const onSubmit = async (formData) => {
    // Validar ubicación en creación
    if (!editId) {
      if (!latlng.lat || !latlng.lng) {
        Swal.fire(
          "Ubicación requerida",
          "Haz clic en el mapa para marcar la ubicación del negocio.",
          "warning"
        );
        return;
      }
    }

    const data = new FormData();
    data.append("nombre", formData.nombre);
    data.append("descripcion", formData.descripcion);
    data.append("categoriaId", formData.categoriaId);
    data.append("modeloMonetizacion", formData.modeloMonetizacion);

    // ⬇️ NUEVO: Datos Bancarios
    data.append("banco", formData.banco);
    data.append("tipoCuenta", formData.tipoCuenta);
    data.append("numeroCuenta", formData.numeroCuenta);
    data.append("titularCuenta", formData.titularCuenta);

    // ⬇️ NUEVO: enviar ubicación y dirección
    if (latlng.lat != null && latlng.lng != null) {
      data.append("latitud", String(latlng.lat));
      data.append("longitud", String(latlng.lng));
    }
    if (direccionTexto?.trim()) {
      data.append("direccionTexto", direccionTexto.trim());
    }

    if (formData.imagenNegocio instanceof File) {
      data.append("imagenNegocio", formData.imagenNegocio);
    }

    if (!editId && userId) {
      data.append("userId", userId);
    }

    try {
      if (editId) {
        const message = await updateNegocio(editId, data);
        Swal.fire("Actualizado", message, "success");
        setEditId(null);
      } else {
        const message = await createNegocio(data);
        Swal.fire("Creado", message, "success");
        getNegociosByUser(userId);
      }

      reset({
        nombre: "",
        descripcion: "",
        categoriaId: "",
        imagenNegocio: null,
        modeloMonetizacion: "",
        banco: "",
        tipoCuenta: "",
        numeroCuenta: "",
        titularCuenta: "",
      });
      setPreviewImage(null);

      // limpiar ubicación y dirección
      setLatlng({ lat: null, lng: null });
      setDireccionTexto("");
    } catch (error) {
      Swal.fire("Error", error.message || "Error al guardar", "error");
    }
  };

  const handleEdit = (negocio) => {
    reset({
      nombre: negocio.nombre,
      descripcion: negocio.descripcion,
      categoriaId: negocio.categoria?.id || "",
      modeloMonetizacion: negocio.modeloMonetizacion || "",
      banco: negocio.banco || "",
      tipoCuenta: negocio.tipoCuenta || "",
      numeroCuenta: negocio.numeroCuenta || "",
      titularCuenta: negocio.titularCuenta || "",
    });
    setPreviewImage(negocio.imagenUrl);
    setEditId(negocio.id);

    // ⬇️ Precargar ubicación y dirección (si tu API las devuelve)
    setLatlng({
      lat: negocio.latitud ?? null,
      lng: negocio.longitud ?? null,
    });
    setDireccionTexto(negocio.direccionTexto ?? "");

    formRef.current?.scrollIntoView({ behavior: "smooth" });
  };

  const handleCancel = () => {
    reset({
      nombre: "",
      descripcion: "",
      categoriaId: "",
      imagenNegocio: null,
      modeloMonetizacion: "",
      banco: "",
      tipoCuenta: "",
      numeroCuenta: "",
      titularCuenta: "",
    });
    setPreviewImage(null);
    setEditId(null);

    // limpiar ubicación y dirección
    setLatlng({ lat: null, lng: null });
    setDireccionTexto("");
  };

  const handleDelete = async (id) => {
    const confirm = await Swal.fire({
      title: "¿Eliminar negocio?",
      text: "Esta acción no se puede deshacer.",
      icon: "warning",
      showCancelButton: true,
      confirmButtonText: "Sí, eliminar",
    });

    if (confirm.isConfirmed) {
      try {
        const message = await deleteNegocio(id);
        Swal.fire("Eliminado", message, "success");
      } catch (error) {
        Swal.fire(
          "Error",
          error.message || "No se pudo eliminar el negocio",
          "error"
        );
      }
    }
  };

  return (
    <div className="bg-gray-50">
      <div className="p-6 max-w-6xl mx-auto">
        <h2 className="text-2xl text-center font-bold mb-8 text-gray-800">
          {editId ? (
            <>
              <FiEdit2 className="inline mr-2 text-blue-600" />
              Editar Negocio
            </>
          ) : (
            <>
              <FiCheckCircle className="inline mr-2 text-green-600" />
              Crear Negocio
            </>
          )}
        </h2>

        <form
          ref={formRef}
          id="form-negocio"
          onSubmit={handleSubmit(onSubmit)}
          className="grid grid-cols-1 md:grid-cols-2 gap-6 bg-white px-4 py-6 rounded-lg shadow-lg border border-gray-200 mb-12 "
        >
          <div className="col-span-2 md:col-span-1 flex flex-col">
            <label className="text-center font-semibold text-xs">
              (Comisión pago por producto) & (Suscripción pago mensual)
            </label>
            <select
              {...register("modeloMonetizacion")}
              disabled={!!editId}
              className={`select-floating ${errors.modeloMonetizacion ? "border-red-500" : "border-gray-300"
                }`}
            >
              <option value="" className="text-center">
                Seleccione un modelo
              </option>
              <option value="COMISION">Comisión</option>
              <option value="SUSCRIPCION">Suscripción</option>
            </select>
            {errors.modeloMonetizacion && (
              <p className="text-red-500 text-sm mt-1">
                {errors.modeloMonetizacion.message}
              </p>
            )}
          </div>

          <div className="col-span-2 md:col-span-1 flex flex-col">
            <label className="text-center font-semibold text-xs">
              Categorías de Negocio
            </label>
            <select
              {...register("categoriaId")}
              disabled={!!editId}
              className={`select-floating ${errors.categoriaId ? "border-red-500" : "border-gray-300"
                }`}
            >
              <option value="" className="text-center">
                Seleccione una categoría
              </option>
              {categorias.map((cat) => (
                <option key={cat.id} value={cat.id}>
                  {cat.nombre}
                </option>
              ))}
            </select>
            {errors.categoriaId && (
              <p className="text-red-500 text-sm mt-1">
                {errors.categoriaId.message}
              </p>
            )}
          </div>

          <div className="col-span-2 md:col-span-1 flex items-center flex-col justify-center">
            <input
              type="text"
              disabled={isLoading}
              placeholder="Nombre de tu negocio"
              {...register("nombre")}
              className={`input text-center ${errors.nombre ? "border-red-500" : "border-gray-300"
                }`}
            />
            {errors.nombre && (
              <p className="text-red-500 text-sm mt-1">
                {errors.nombre.message}
              </p>
            )}
          </div>

          <div className="col-span-1 flex flex-col items-center gap-3 ">
            <label
              htmlFor="imagenNegocio"
              className="cursor-pointer border-2 border-dashed border-gray-300 rounded-lg w-full max-w-sm aspect-video flex justify-center items-center overflow-hidden p-1 hover:border-blue-950 transition"
              title="Subir imagen del negocio"
            >
              {previewImage ? (
                <img
                  src={previewImage}
                  alt="Preview"
                  className="w-full h-full object-cover rounded-lg"
                />
              ) : (
                <span className="text-gray-400 flex flex-col items-center gap-2 text-center text-sm">
                  <FiImage size={24} />
                  + Imagen del negocio <br />
                  Relación 16:9 <br />
                  Sugerido: 1920 × 1080 px
                </span>
              )}
            </label>

            <input
              id="imagenNegocio"
              type="file"
              accept="image/*"
              className="hidden"
              {...register("imagenNegocio")}
              onChange={(e) => {
                const file = e.target.files?.[0];
                if (file) {
                  const reader = new FileReader();
                  reader.onload = () => setPreviewImage(reader.result);
                  reader.readAsDataURL(file);
                  setValue("imagenNegocio", file);
                }
              }}
            />
            {errors.imagenNegocio && (
              <p className="text-red-500 text-sm mt-1">
                {errors.imagenNegocio.message}
              </p>
            )}
          </div>

          <div className="col-span-2 flex flex-col max-h-28 overflow-y-auto">
            <textarea
              placeholder="Cuéntanos qué vendes. Ej: Hamburguesas caseras y jugos naturales"
              {...register("descripcion")}
              className={`input text-center ${errors.descripcion ? "border-red-500" : "border-gray-300"
                }`}
              rows={4}
            />
            {errors.descripcion && (
              <p className="text-red-500 text-sm mt-1">
                {errors.descripcion.message}
              </p>
            )}
          </div>

          {/* ⬇️ NUEVO: Bloque de ubicación */}
          <div className="col-span-2">
            <h4 className="text-lg font-semibold text-gray-800 mb-2">
              Ubicación del negocio
            </h4>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div className="md:col-span-2">
                <p className="text-sm text-gray-600 mb-2">
                  Haz clic en el mapa para marcar la ubicación exacta.
                </p>
                <NegocioUbicacionPicker
                  value={latlng}
                  onChange={(coords) =>
                    setLatlng({
                      lat: Number(coords.lat),
                      lng: Number(coords.lng),
                    })
                  }
                  height="300px"
                />

                <div className="flex gap-4 text-sm text-gray-700 mt-2">
                  <span>
                    <strong>Lat:</strong>{" "}
                    {typeof latlng.lat === "number"
                      ? latlng.lat.toFixed(6)
                      : "—"}
                  </span>
                  <span>
                    <strong>Lng:</strong>{" "}
                    {typeof latlng.lng === "number"
                      ? latlng.lng.toFixed(6)
                      : "—"}
                  </span>
                </div>
              </div>

              <div className="md:col-span-1">
                <label className="text-sm font-semibold text-gray-700">
                  Dirección (opcional)
                </label>
                <textarea
                  value={direccionTexto}
                  onChange={(e) => setDireccionTexto(e.target.value)}
                  placeholder="Referencia, calle, barrio, etc. (máx 200)"
                  maxLength={200}
                  rows={6}
                  className="w-full mt-1 border rounded-lg px-3 py-2 focus:ring-2 focus:ring-blue-500 outline-none"
                />
                <p className="text-xs text-gray-500 mt-1">
                  Esto ayuda a tus clientes y al repartidor.
                </p>
              </div>
            </div>
          </div>
          {/* ⬇️ NUEVO: Datos Bancarios (Bloque Completo) */}
          <div className="col-span-2 border-t pt-4 mt-2">
            <h4 className="text-lg font-semibold text-gray-800 mb-4 text-center">
              Datos Bancarios (Para recibir pagos)
            </h4>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {/* Banco */}
              <div className="flex flex-col">
                <input
                  type="text"
                  placeholder="Nombre del Banco (ej: Pichincha)"
                  {...register("banco")}
                  className={`input ${errors.banco ? "border-red-500" : "border-gray-300"}`}
                />
                {errors.banco && <p className="text-red-500 text-xs mt-1">{errors.banco.message}</p>}
              </div>

              {/* Tipo de Cuenta */}
              <div className="flex flex-col">
                <select
                  {...register("tipoCuenta")}
                  className={`input ${errors.tipoCuenta ? "border-red-500" : "border-gray-300"}`}
                >
                  <option value="">Tipo de cuenta</option>
                  <option value="Ahorros">Ahorros</option>
                  <option value="Corriente">Corriente</option>
                </select>
                {errors.tipoCuenta && <p className="text-red-500 text-xs mt-1">{errors.tipoCuenta.message}</p>}
              </div>

              {/* Número de Cuenta */}
              <div className="flex flex-col">
                <input
                  type="text"
                  placeholder="Número de Cuenta"
                  {...register("numeroCuenta")}
                  className={`input ${errors.numeroCuenta ? "border-red-500" : "border-gray-300"}`}
                />
                {errors.numeroCuenta && <p className="text-red-500 text-xs mt-1">{errors.numeroCuenta.message}</p>}
              </div>

              {/* Titular */}
              <div className="flex flex-col">
                <input
                  type="text"
                  placeholder="Nombre del Titular"
                  {...register("titularCuenta")}
                  className={`input ${errors.titularCuenta ? "border-red-500" : "border-gray-300"}`}
                />
                {errors.titularCuenta && <p className="text-red-500 text-xs mt-1">{errors.titularCuenta.message}</p>}
              </div>
            </div>
          </div>

          <div className="col-span-2 flex justify-center gap-4">
            <button
              type="submit"
              disabled={
                createStatus === "pending" || updateStatus === "pending"
              }
              className="btn flex justify-center items-center gap-3"
            >
              {editId ? (
                updateStatus === "pending" ? (
                  <>
                    <FiCheckCircle className="animate-spin" />
                    Actualizando...
                  </>
                ) : (
                  <>
                    <FiCheckCircle />
                    Actualizar
                  </>
                )
              ) : createStatus === "pending" ? (
                <>
                  <FiCheckCircle className="animate-spin" />
                  Creando...
                </>
              ) : (
                <>
                  <FiCheckCircle />
                  Crear
                </>
              )}
            </button>

            <button
              type="button"
              onClick={handleCancel}
              className="btn-cancelar"
            >
              <FiXCircle />
              Cancelar
            </button>
          </div>
        </form>

        <h3 className="text-2xl font-bold mb-6 text-gray-800 text-center">
          Mis Negocios
        </h3>

        {
          loading && (
            <CreatingPostAnimated message="Cargando Mis Negocios....." />
          )
        }
        {negocios.length === 0 && !loading && <NoNegocios />}

        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-8">
          {negocios.map((negocio) => (
            <div
              key={negocio.id}
              className="bg-white shadow-xl rounded-t-md overflow-hidden border border-gray-200 hover:shadow-2xl transition"
            >
              <div className="relative w-full pt-[56.25%] rounded-t-md overflow-hidden">
                <img
                  src={negocio.imagenUrl}
                  alt={negocio.nombre}
                  className="absolute top-0 left-0 w-full h-full object-cover"
                />
              </div>

              <div className="p-6">
                <h4 className="text-xl font-semibold mb-2 text-gray-900 flex items-center justify-between">
                  {capitalize(negocio.nombre)}
                  <span
                    className={`flex items-center gap-1 text-sm px-2 py-1 rounded-lg font-bold ${statusColors[negocio.statusNegocio] ||
                      "bg-gray-400 text-white"
                      }`}
                  >
                    {statusIcons[negocio.statusNegocio] || (
                      <FiClock className="text-white" />
                    )}
                    {negocio.statusNegocio}
                  </span>
                </h4>

                {negocio?.descripcion && (
                  <div className="w-full">
                    <p
                      className={`text-gray-700 leading-relaxed ${mostrarTodo ? "" : "line-clamp-3"
                        }`}
                    >
                      {capitalize(negocio.descripcion)}
                    </p>
                    {negocio.descripcion.length > 100 && (
                      <div className="flex justify-end">
                        <button
                          onClick={() => setMostrarTodo(!mostrarTodo)}
                          className="text-blue-600 text-sm mt-1 hover:underline"
                        >
                          {mostrarTodo ? "Leer menos" : "Leer más"}
                        </button>
                      </div>
                    )}
                  </div>
                )}

                <p className="text-sm text-gray-600 mb-1">
                  <strong>Categoría:</strong> {negocio.categoria?.nombre}
                </p>
                <p className="text-sm text-gray-600 mb-1">
                  <strong>Modelo:</strong>{" "}
                  <span
                    className={`font-semibold ${negocio.modeloMonetizacion === "COMISION"
                      ? "text-purple-700"
                      : "text-blue-700"
                      }`}
                  >
                    {negocio.modeloMonetizacion}
                  </span>
                </p>

                {/* ⬇️ Mostrar ubicación si viene del backend */}
                {negocio.latitud != null && negocio.longitud != null && (
                  <p className="text-sm text-gray-600 mb-1">
                    <strong>Ubicación:</strong>{" "}
                    {negocio.latitud.toFixed?.(6) ?? negocio.latitud},{" "}
                    {negocio.longitud.toFixed?.(6) ?? negocio.longitud}
                  </p>
                )}
                {negocio.direccionTexto && (
                  <p className="text-sm text-gray-600 mb-1">
                    <strong>Dirección:</strong> {negocio.direccionTexto}
                  </p>
                )}

                <p className="text-sm text-gray-500">
                  <strong>Creado:</strong>{" "}
                  {dayjs(negocio.created_at).format("DD/MM/YYYY HH:mm")}
                </p>

                {negocio.statusNegocio === "PENDIENTE" && (
                  <p className="bg-yellow-300 text-black font-semibold p-2 rounded-md text-sm animate-subtleAlert">
                    Su negocio está pendiente de activación. Acérquese a la
                    oficina (N56D y Antonio Cabezas, Atucucho) o llame al
                    0997985449. Mientras tanto, ya puede empezar a agregar
                    productos.
                  </p>
                )}
                {negocio.statusNegocio === "ACTIVO" && (
                  <div className="flex justify-center mt-4">
                    <button
                      onClick={async () => {
                        try {
                          const msg = await toggleAbiertoCerrado(negocio.id);
                          Swal.fire("Éxito", msg, "success");
                        } catch (error) {
                          Swal.fire("Error", error.message, "error");
                        }
                      }}
                      disabled={toggleStatus === "pending"}
                      className={`flex items-center gap-2 px-4 py-2 rounded-lg font-semibold shadow-md transition
        ${negocio.estadoNegocio === "ABIERTO" ? "btn bg-green-600" : "btn "}`}
                    >
                      {toggleStatus === "pending" ? (
                        <>
                          <FiClock className="animate-spin" /> Cambiando...
                        </>
                      ) : negocio.estadoNegocio === "ABIERTO" ? (
                        <>
                          <FiToggleRight /> Cerrar Negocio
                        </>
                      ) : (
                        <>
                          <FiToggleLeft /> Abrir Negocio
                        </>
                      )}
                    </button>
                  </div>
                )}

                <div className="flex justify-center gap-6 mt-6">
                  <button
                    onClick={() => handleEdit(negocio)}
                    className="btn"
                    aria-label={`Editar negocio ${negocio.nombre}`}
                  >
                    <FiEdit2 />
                    Editar
                  </button>

                  <button
                    onClick={() => handleDelete(negocio.id)}
                    disabled={
                      deleteStatus === "pending" ||
                      negocio.statusNegocio === "ACTIVO"
                    }
                    className={`btn-eliminar flex items-center gap-2 transition
                      disabled:opacity-50 disabled:cursor-not-allowed
                      disabled:!bg-gray-300 disabled:!text-gray-600`}
                    aria-label={`Eliminar negocio ${negocio.nombre}`}
                    title={
                      negocio.statusNegocio === "ACTIVO"
                        ? "No puedes eliminar un negocio ACTIVO. Desactívalo primero."
                        : "Eliminar negocio"
                    }
                  >
                    {deleteStatus === "pending" ? (
                      <>
                        <FiTrash2 className="animate-spin" />
                        Eliminando...
                      </>
                    ) : (
                      <>
                        <FiTrash2 />
                        Eliminar
                      </>
                    )}
                  </button>
                </div>

                <div className="flex justify-center mt-3">
                  <button
                    onClick={() =>
                      navigate(`/negocio/${negocio.id}/productos`, {
                        state: {
                          modeloMonetizacion: negocio.modeloMonetizacion,
                          negocioId: negocio.id,
                        },
                      })
                    }
                    className="btn"
                  >
                    <FiImage />
                    Agregar Productos
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div >
    </div >
  );
}

export default UserMiNegocio;
