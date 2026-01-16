import React, { useState, useEffect } from "react";
import { useProductoStore } from "../../../../context/useProducto";
// Importé FiSave para el botón de actualizar
import {
  FiSearch,
  FiXCircle,
  FiCopy,
  FiSave,
  FiCheckCircle,
  FiClock,
  FiSlash,
  FiPhone,
  FiBox,
  FiTag,
  FiUser,
  FiDollarSign,
  FiAlertTriangle,
} from "react-icons/fi";
import { FaStore } from "react-icons/fa";
import { motion } from "framer-motion";
import Swal from "sweetalert2";
// Importé Spinner para el botón de carga
import { CreatingPostAnimated, Spinner, capitalize } from "../../../../utils";

const ProductosAdminList = () => {
  const {
    productos,
    loadingAdminSearch,
    errorAdminSearch,
    adminSearchProducto,
    updateProductoAdmin,
    clearErrorAdminSearch,
  } = useProductoStore();

  const [negocioId, setNegocioId] = useState("");
  const [status, setStatus] = useState("");
  const [searched, setSearched] = useState(false);
  const [updatingId, setUpdatingId] = useState(null); // Nuevo estado para controlar el spinner de cada botón

  // Estados para paginación
  const [offset, setOffset] = useState(0);
  const [total, setTotal] = useState(0);
  const limit = 5;

  // Estado para almacenar los cambios locales antes de guardar
  const [editedProductos, setEditedProductos] = useState({});

  // 🔍 Función para buscar productos
  const fetchProductos = async (newOffset = 0) => {
    try {
      const data = await adminSearchProducto({
        negocioId: negocioId.trim() || undefined,
        status: status || undefined,
        limit,
        offset: newOffset,
      });
      setTotal(data.total || 0);
      setOffset(newOffset);
      setSearched(true);
    } catch (error) {
      Swal.fire("Error", error.message || "No se pudo buscar", "error");
    }
  };

  const handleSearch = (e) => {
    e.preventDefault();
    setEditedProductos({}); // Limpia ediciones al buscar
    fetchProductos(0);
  };

  const handleClear = () => {
    setNegocioId("");
    setStatus("");
    clearErrorAdminSearch();
    setSearched(false);
    setOffset(0);
    setEditedProductos({}); // Limpia ediciones al limpiar
    // fetchProductos(0); // Quité esta línea para no recargar automáticamente
  };

  // --- Lógica de Edición ---

  const handleChange = (id, field, value) => {
    setEditedProductos((prev) => ({
      ...prev,
      [id]: { ...prev[id], [field]: value },
    }));
  };

  // 💡 FUNCIÓN AUXILIAR: Obtiene el valor actual (editado o original)
  const getFieldValue = (producto, field) => {
    const edited = editedProductos[producto.id] || {};

    // Valores predeterminados si no están en la edición
    const defaultValue = {
      nombre: producto.nombre,
      descripcion: producto.descripcion,
      precio: producto.precio,
      precioParaApp: producto.precioParaApp ?? 0,
      statusProducto: producto.statusProducto,
      // Convertir booleano a string para que el select funcione correctamente
      disponible:
        producto.disponible !== undefined
          ? producto.disponible
            ? "true"
            : "false"
          : "true",
    };

    return edited[field] !== undefined ? edited[field] : defaultValue[field];
  };

  const handleImageChange = (id, file) => {
    const preview = URL.createObjectURL(file);
    handleChange(id, "imagenUrl", preview); // Para mostrar la previsualización
    handleChange(id, "newImagen", file); // Para enviar al backend
  };

  const handleUpdate = async (id) => {
    const cambios = editedProductos[id];
    if (!cambios || Object.keys(cambios).length === 0) return;

    const formData = new FormData();
    for (const key in cambios) {
      // Manejar la imagen de forma especial
      if (key === "newImagen") {
        formData.append("imagen", cambios[key]);
      }
      // Excluir la URL de previsualización que es solo local
      else if (key !== "imagenUrl") {
        // 🚨 CRÍTICO: Convertir el string de 'disponible' a booleano
        if (key === "disponible") {
          formData.append(key, cambios[key] === "true");
        } else {
          formData.append(key, cambios[key]);
        }
      }
    }

    try {
      setUpdatingId(id); // Activa el spinner
      await updateProductoAdmin(id, formData);
      Swal.fire("Éxito", "Producto actualizado correctamente", "success");

      // Limpiar cambios locales después de una actualización exitosa
      setEditedProductos((prev) => {
        const nuevo = { ...prev };
        delete nuevo[id];
        return nuevo;
      });
      // Opcional: Recargar la lista para mostrar el valor actualizado del servidor
      fetchProductos(offset);
    } catch (error) {
      Swal.fire("Error", error.message || "No se pudo actualizar", "error");
    } finally {
      setUpdatingId(null); // Desactiva el spinner
    }
  };

  // --- Lógica de Copiar ---

  const copyToClipboard = (text, label) => {
    navigator.clipboard.writeText(text);
    Swal.fire({
      title: "Copiado ✅",
      text: `${label} copiado al portapapeles`,
      icon: "success",
      timer: 1000,
      showConfirmButton: false,
    });
  };

  // 📦 Cargar productos iniciales y manejar errores globales
  useEffect(() => {
    if (productos.length === 0 && !searched) {
      fetchProductos(0);
    }
    if (errorAdminSearch) {
      Swal.fire("Error", errorAdminSearch, "error");
      clearErrorAdminSearch();
    }
  }, [productos, searched, errorAdminSearch, clearErrorAdminSearch]);
  const getStatusStyles = (status) => {
    switch (status) {
      case "ACTIVO":
        return {
          icon: <FiCheckCircle className="text-white" size={14} />,
          className:
            "bg-green-500 text-white font-semibold px-3 py-1 rounded-full text-xs flex items-center gap-1 w-fit",
        };
      case "PENDIENTE":
        return {
          icon: <FiClock className="text-black" size={14} />,
          className:
            "bg-yellow-500 text-white font-semibold px-3 py-1 rounded-full text-xs flex items-center gap-1 w-fit",
        };
      case "BLOQUEADO":
        return {
          icon: <FiSlash className="text-white" size={14} />,
          className:
            "bg-red-500 text-white font-semibold px-3 py-1 rounded-full text-xs flex items-center gap-1 w-fit",
        };
      case "SUSPENDIDO":
        return {
          icon: <FiAlertTriangle className="text-white" size={14} />,
          className:
            "bg-gray-500 text-white font-semibold px-3 py-1 rounded-full text-xs flex items-center gap-1 w-fit",
        };
      default:
        return {
          icon: null,
          className:
            "bg-gray-200 text-gray-600 font-semibold px-3 py-1 rounded-full text-xs flex items-center gap-1 w-fit",
        };
    }
  };

  return (
    <div className="p-4 md:p-6 max-w-7xl mx-auto">
      <h2 className="text-3xl font-bold text-white flex items-center gap-3 mb-8">
        <span className="bg-purple-600 p-2 rounded-lg shadow-lg shadow-purple-500/30">
          <FiBox size={24} className="text-white" />
        </span>
        Productos
        <span className="text-sm font-normal text-gray-400 bg-gray-800 px-3 py-1 rounded-full border border-gray-700">
          {total} encontrados
        </span>
      </h2>

      {/* 🔍 Barra de búsqueda */}
      <div className="bg-gray-800/50 backdrop-blur-sm p-4 rounded-2xl border border-gray-700/50 mb-8 shadow-xl">
        <form
          onSubmit={handleSearch}
          className="flex flex-col md:flex-row gap-4"
        >
          <div className="flex-1 flex items-center bg-gray-900/80 rounded-xl px-4 py-3 border border-gray-700 focus-within:border-purple-500 focus-within:ring-2 focus-within:ring-purple-500/20 transition-all">
            <FiSearch size={20} className="text-gray-400" />
            <input
              type="text"
              placeholder="Buscar por ID del negocio..."
              value={negocioId}
              onChange={(e) => setNegocioId(e.target.value)}
              className="flex-1 bg-transparent border-none outline-none text-white placeholder-gray-500 ml-3"
            />
          </div>

          <div className="flex gap-2">
            <select
              value={status}
              onChange={(e) => setStatus(e.target.value)}
              className="bg-gray-900/80 text-gray-300 border border-gray-700 rounded-xl px-4 py-3 outline-none focus:border-purple-500 focus:ring-2 focus:ring-purple-500/20 transition-all cursor-pointer min-w-[160px]"
            >
              <option value="">Todos los estados</option>
              <option value="ACTIVO">Activos</option>
              <option value="PENDIENTE">Pendientes</option>
              <option value="SUSPENDIDO">Suspendidos</option>
              <option value="BLOQUEADO">Bloqueados</option>
            </select>

            <button
              type="submit"
              disabled={loadingAdminSearch}
              className="bg-purple-600 hover:bg-purple-700 text-white px-6 py-3 rounded-xl font-semibold transition-colors disabled:opacity-50 flex items-center gap-2"
            >
              {loadingAdminSearch && updatingId === null ? (
                <Spinner className="w-5 h-5" />
              ) : (
                <FiSearch size={18} />
              )}
              Buscar
            </button>

            {searched && (
              <button
                type="button"
                onClick={handleClear}
                className="bg-red-500/10 text-red-400 hover:bg-red-500/20 border border-red-500/20 px-4 py-3 rounded-xl transition-colors flex items-center gap-2"
              >
                <FiXCircle size={18} />
              </button>
            )}
          </div>
        </form>
      </div>

      {/* 🔄 Estado de carga */}
      {loadingAdminSearch && updatingId === null && (
        <div className="flex justify-center items-center py-20">
          <CreatingPostAnimated message="Buscando productos..." />
        </div>
      )}

      {/* 📦 Lista de productos */}
      {!loadingAdminSearch &&
        (searched || productos?.length > 0) &&
        productos?.length > 0 && (
          <>
            <motion.div
              layout
              className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-3 gap-6"
            >
              {productos.map((producto) => {
                const edited = editedProductos[producto.id] || {};
                const hasChanges = Object.keys(edited).length > 0;
                const statusStyle = getStatusStyles(producto.statusProducto);

                // Valores actuales
                const currentNombre = getFieldValue(producto, "nombre");
                const currentDescripcion = getFieldValue(producto, "descripcion");
                const currentPrecio = getFieldValue(producto, "precio");
                const currentPrecioApp = getFieldValue(
                  producto,
                  "precioParaApp"
                );
                const currentDisponible = getFieldValue(producto, "disponible");
                const currentStatus = getFieldValue(producto, "statusProducto");

                return (
                  <motion.div
                    key={producto.id}
                    initial={{ opacity: 0, scale: 0.95 }}
                    animate={{ opacity: 1, scale: 1 }}
                    transition={{ duration: 0.2 }}
                    className="group bg-white rounded-2xl shadow-lg border border-gray-100 overflow-hidden hover:shadow-2xl hover:border-purple-200 transition-all duration-300 flex flex-col"
                  >
                    {/* HEAD: Imagen + Badges */}
                    <div className="relative h-48 bg-gray-100 overflow-hidden">
                      <img
                        src={edited.imagenUrl || producto.imagenUrl || "/placeholder.png"}
                        alt={producto.nombre}
                        className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-110 cursor-pointer"
                        onClick={() => {
                          const input = document.createElement("input");
                          input.type = "file";
                          input.accept = "image/*";
                          input.onchange = (e) =>
                            handleImageChange(producto.id, e.target.files[0]);
                          input.click();
                        }}
                      />
                      <div className="absolute top-3 right-3 flex flex-col gap-2 items-end">
                        <div className={`${statusStyle.className} shadow-sm backdrop-blur-md`}>
                          {statusStyle.icon}
                          <span className="ml-1 text-[10px] tracking-wider uppercase">
                            {producto.statusProducto}
                          </span>
                        </div>
                        <span
                          className={`px-3 py-1 rounded-full text-[10px] font-bold uppercase tracking-wider shadow-sm backdrop-blur-md ${currentDisponible === "true"
                              ? "bg-green-500 text-white"
                              : "bg-gray-500 text-white"
                            }`}
                        >
                          {currentDisponible === "true" ? "Disponible" : "Agotado"}
                        </span>
                      </div>
                      <div className="absolute bottom-3 left-3 bg-black/60 text-white px-2 py-1 rounded-lg text-xs backdrop-blur-sm flex items-center gap-1">
                        <FiTag /> {producto.vecesPedidoApp || 0} pedidos
                      </div>
                    </div>

                    {/* BODY */}
                    <div className="p-5 flex-1 flex flex-col gap-4">
                      {/* ID y Titulo */}
                      <div>
                        <button
                          onClick={() => copyToClipboard(producto.id, "ID Producto")}
                          className="text-[10px] text-gray-400 hover:text-purple-600 transition-colors flex items-center gap-1 mb-1"
                        >
                          #{producto.id.slice(0, 8)}... <FiCopy size={10} />
                        </button>
                        <input
                          type="text"
                          value={currentNombre}
                          onChange={(e) => handleChange(producto.id, "nombre", e.target.value)}
                          className="w-full text-lg font-bold text-gray-900 bg-transparent border-b border-transparent hover:border-gray-200 focus:border-purple-500 outline-none transition-colors truncate"
                          placeholder="Nombre del producto"
                        />
                      </div>

                      {/* Descripción */}
                      <textarea
                        value={currentDescripcion ?? ""}
                        onChange={(e) =>
                          handleChange(producto.id, "descripcion", e.target.value)
                        }
                        rows={2}
                        className="w-full text-sm text-gray-500 bg-gray-50 rounded-lg p-2 border border-gray-100 focus:border-purple-500 outline-none resize-none"
                        placeholder="Descripción..."
                      />

                      {/* Precios (Grid) */}
                      <div className="grid grid-cols-2 gap-3">
                        <div className="bg-gray-50 p-2 rounded-xl border border-gray-100">
                          <span className="text-[10px] text-gray-400 uppercase font-bold block mb-1">
                            Precio Público
                          </span>
                          <div className="flex items-center gap-1">
                            <FiDollarSign className="text-gray-400" size={12} />
                            <input
                              type="number"
                              step="0.01"
                              value={currentPrecio}
                              onChange={(e) =>
                                handleChange(producto.id, "precio", e.target.value)
                              }
                              className="w-full bg-transparent font-semibold text-gray-700 outline-none"
                            />
                          </div>
                        </div>
                        <div className="bg-purple-50 p-2 rounded-xl border border-purple-100">
                          <span className="text-[10px] text-purple-600 uppercase font-bold block mb-1">
                            Precio App
                          </span>
                          <div className="flex items-center gap-1">
                            <FiDollarSign className="text-purple-600" size={12} />
                            <input
                              type="number"
                              step="0.01"
                              value={currentPrecioApp}
                              onChange={(e) =>
                                handleChange(producto.id, "precioParaApp", e.target.value)
                              }
                              className="w-full bg-transparent font-bold text-purple-700 outline-none"
                            />
                          </div>
                        </div>
                      </div>

                      {/* Configuración (Selects) */}
                      <div className="grid grid-cols-2 gap-3">
                        <div>
                          <label className="text-[10px] font-bold text-gray-400 uppercase tracking-wider mb-1 block">
                            Disponibilidad
                          </label>
                          <select
                            value={currentDisponible}
                            onChange={(e) =>
                              handleChange(producto.id, "disponible", e.target.value)
                            }
                            className="w-full bg-white border border-gray-200 text-gray-700 text-xs rounded-lg px-2 py-1.5 outline-none focus:border-purple-500"
                          >
                            <option value="true">Disponible</option>
                            <option value="false">Agotado</option>
                          </select>
                        </div>
                        <div>
                          <label className="text-[10px] font-bold text-gray-400 uppercase tracking-wider mb-1 block">
                            Estado
                          </label>
                          <select
                            value={currentStatus}
                            onChange={(e) =>
                              handleChange(producto.id, "statusProducto", e.target.value)
                            }
                            className="w-full bg-white border border-gray-200 text-gray-700 text-xs rounded-lg px-2 py-1.5 outline-none focus:border-purple-500"
                          >
                            <option value="ACTIVO">Activo</option>
                            <option value="PENDIENTE">Pendiente</option>
                            <option value="BLOQUEADO">Bloqueado</option>
                            <option value="SUSPENDIDO">Suspendido</option>
                          </select>
                        </div>
                      </div>

                      <hr className="border-dashed border-gray-200" />

                      {/* Info Negocio */}
                      <div className="bg-blue-50/50 rounded-xl p-3 border border-blue-100/50">
                        <div className="flex items-center justify-between mb-2">
                          <h4 className="text-xs font-bold text-blue-800 flex items-center gap-1">
                            <FaStore /> Datos del Negocio
                          </h4>
                          {producto.negocio && (
                            <button
                              onClick={() => copyToClipboard(producto.negocio.id, "ID Negocio")}
                              className="text-[10px] text-blue-400 hover:text-blue-600"
                            >
                              ID <FiCopy className="inline" size={10} />
                            </button>
                          )}
                        </div>
                        <div className="space-y-1">
                          <p className="text-xs text-blue-900 truncate font-medium">
                            {producto.negocio?.nombre || "Sin nombre"}
                          </p>
                          <div className="flex justify-between text-[10px] text-blue-700">
                            <span>{producto.negocio?.categoria?.nombre || "Sin cat."}</span>
                            <span>{producto.negocio?.estado || "Sin estado"}</span>
                          </div>
                        </div>
                      </div>

                      {/* Info Dueño */}
                      {producto.negocio?.dueño && (
                        <div className="bg-gray-50 rounded-xl p-3 border border-gray-100">
                          <div className="flex items-center justify-between mb-1">
                            <h4 className="text-xs font-bold text-gray-600 flex items-center gap-1">
                              <FiUser /> Dueño
                            </h4>
                            <button
                              onClick={() => copyToClipboard(producto.negocio.dueño.id, "ID Dueño")}
                              className="text-[10px] text-gray-400 hover:text-gray-600"
                            >
                              ID <FiCopy className="inline" size={10} />
                            </button>
                          </div>
                          <div className="flex items-center justify-between">
                            <span className="text-xs text-gray-800 truncate max-w-[120px]">
                              {capitalize(producto.negocio.dueño.nombre)} {capitalize(producto.negocio.dueño.apellido)}
                            </span>
                            {producto.negocio.dueño.whatsapp && (
                              <a
                                href={`https://wa.me/${producto.negocio.dueño.whatsapp.replace(/^0/, "593")}`}
                                target="_blank"
                                rel="noopener noreferrer"
                                className="text-green-600 hover:text-green-700 bg-green-50 px-2 py-1 rounded-md text-[10px] font-bold flex items-center gap-1 transition-colors"
                              >
                                <FiPhone size={10} /> WhatsApp
                              </a>
                            )}
                          </div>
                        </div>
                      )}

                      {/* Data Footer */}
                      <div className="mt-auto pt-2 flex items-center justify-between text-[10px] text-gray-400">
                        <span className="flex items-center gap-1">
                          <FiClock size={10} />
                          {producto.created_at ? new Date(producto.created_at).toLocaleDateString() : "—"}
                        </span>
                      </div>
                    </div>

                    {/* Action Footer */}
                    <div className="p-4 bg-gray-50 border-t border-gray-100">
                      <button
                        onClick={() => handleUpdate(producto.id)}
                        disabled={!hasChanges || updatingId === producto.id}
                        className={`w-full py-2.5 rounded-xl font-bold text-sm flex items-center justify-center gap-2 transition-all ${hasChanges
                            ? "bg-purple-600 text-white hover:bg-purple-700 shadow-md shadow-purple-500/20"
                            : "bg-gray-200 text-gray-400 cursor-not-allowed"
                          }`}
                      >
                        {updatingId === producto.id ? (
                          <Spinner className="w-4 h-4" />
                        ) : (
                          <FiSave size={16} />
                        )}
                        {hasChanges ? "Guardar Cambios" : "Sin Cambios"}
                      </button>
                    </div>
                  </motion.div>
                );
              })}
            </motion.div>

            {/* 🔢 Paginación */}
            <div className="flex flex-col sm:flex-row justify-between items-center gap-4 mt-8 pt-6 border-t border-gray-700">
              <span className="text-sm text-gray-400">
                Página {Math.floor(offset / limit) + 1} de {Math.ceil(total / limit) || 1}
              </span>

              <div className="flex items-center gap-2 bg-gray-800 p-1 rounded-xl shadow-inner">
                <button
                  disabled={offset === 0 || loadingAdminSearch}
                  onClick={() => fetchProductos(offset - limit)}
                  className="px-4 py-2 rounded-lg text-sm font-medium transition-colors disabled:opacity-30 disabled:cursor-not-allowed text-white hover:bg-gray-700"
                >
                  Anterior
                </button>
                <button
                  disabled={offset + limit >= total || loadingAdminSearch}
                  onClick={() => fetchProductos(offset + limit)}
                  className="px-4 py-2 rounded-lg text-sm font-medium transition-colors disabled:opacity-30 disabled:cursor-not-allowed text-white hover:bg-gray-700"
                >
                  Siguiente
                </button>
              </div>
            </div>
          </>
        )}

      {!loadingAdminSearch &&
        (searched || productos?.length > 0) &&
        productos?.length === 0 && (
          <div className="flex flex-col items-center justify-center py-20 text-gray-500 bg-gray-800/30 rounded-3xl border border-gray-700/50 border-dashed">
            <div className="bg-gray-800 p-4 rounded-full mb-4">
              <FiBox size={40} className="text-gray-600" />
            </div>
            <p className="text-lg font-medium">No se encontraron productos</p>
            <p className="text-sm opacity-60 mt-1">Intenta con otros filtros</p>
          </div>
        )}
    </div>
  );
};

export default ProductosAdminList;
