import React, { useEffect, useState } from "react";
import { useNegocioAdmin } from "../../../../context/admin/useNegocioAdmin/useNegocioAdmin";
import {
  FiSearch,
  FiXCircle,
  FiCheckCircle,
  FiClock,
  FiAlertTriangle,
  FiSlash,
  FiCopy,
  FiRefreshCw,
  FiTrash2,
  FiToggleRight,
  FiToggleLeft,
  FiMapPin,
  FiUser,
  FiPhone,
} from "react-icons/fi";
import { FaStore } from "react-icons/fa";
import { motion } from "framer-motion";
import Swal from "sweetalert2";
import { capitalize, CreatingPostAnimated, Spinner } from "../../../../utils";

const NegociosAdminList = () => {
  const {
    negocios,
    totalNegocios,
    loadingGet,
    errorGet,
    getNegociosAdmin,
    categorias: categoriasApi,
    getCategoriasAdmin,
    toggleAbiertoCerradoAdmin,
    toggleStatus,
    updateNegocioAdmin,
    deleteNegocioAdmin,
  } = useNegocioAdmin();

  const [search, setSearch] = useState("");
  const [query, setQuery] = useState("");
  const [statusFilter, setStatusFilter] = useState("");
  const [categoriaFilter, setCategoriaFilter] = useState("");
  const [categorias, setCategorias] = useState([]);
  const [localNegocios, setLocalNegocios] = useState([]);
  const [updatingId, setUpdatingId] = useState(null);
  const [deletingId, setDeletingId] = useState(null);
  const [toggleStatusMap, setToggleStatusMap] = useState({});
  // Estado para la página actual
  const [page, setPage] = useState(1);
  const limit = 4;

  useEffect(() => {
    getCategoriasAdmin().then(() => { });
  }, []);

  useEffect(() => {
    if (categoriasApi) setCategorias(categoriasApi);
  }, [categoriasApi]);

  // Actualiza el useEffect de carga de negocios:
  useEffect(() => {
    const offset = (page - 1) * limit;
    getNegociosAdmin({
      limit,
      offset,
      search: query,
      status: statusFilter || undefined,
      categoriaId: categoriaFilter || undefined,
    });
  }, [getNegociosAdmin, query, statusFilter, categoriaFilter, page]);

  const handleSearch = (e) => {
    e.preventDefault();
    if (!search.trim()) {
      Swal.fire({
        title: "Campo vacío",
        text: "Por favor, ingresa un nombre o palabra clave para buscar.",
        icon: "info",
        confirmButtonColor: "#2563eb",
      });
      return;
    }
    setQuery(search.trim());
  };

  const handleClearAllFilters = () => {
    setSearch("");
    setQuery("");
    setStatusFilter("");
    setCategoriaFilter("");
    Swal.fire({
      title: "Filtros reiniciados",
      text: "Se han mostrado todos los negocios nuevamente.",
      icon: "success",
      timer: 1200,
      showConfirmButton: false,
    });
  };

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

  const openWhatsApp = (number) => {
    if (!number) {
      Swal.fire({
        title: "Sin número",
        text: "Este usuario no tiene número de WhatsApp registrado.",
        icon: "warning",
        confirmButtonColor: "#2563eb",
      });
      return;
    }
    let formatted = number.toString().trim();
    if (formatted.startsWith("0")) formatted = "+593" + formatted.substring(1);
    else if (!formatted.startsWith("+") && !formatted.startsWith("593"))
      formatted = "+593" + formatted;
    const cleanNumber = formatted.replace(/\D/g, "");
    if (cleanNumber.length < 11) {
      Swal.fire({
        title: "Número inválido",
        text: `El número ${number} no tiene un formato válido.`,
        icon: "error",
        confirmButtonColor: "#2563eb",
      });
      return;
    }
    const url = `https://wa.me/${cleanNumber}`;
    window.open(url, "_blank");
  };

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
          icon: <FiClock className="text-white" size={14} />,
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

  useEffect(() => {
    if (errorGet) {
      Swal.fire({
        title: "Error al cargar negocios",
        text: errorGet,
        icon: "error",
        confirmButtonColor: "#2563eb",
      });
    }
  }, [errorGet]);

  // En la copia local de negocios
  useEffect(() => {
    setLocalNegocios(
      negocios.map((n) => ({
        ...n,
        _categoriaId: n.categoria?.id || "",
        _statusNegocio: n.statusNegocio,
        _modeloMonetizacion: n.modeloMonetizacion || "COMISION",
        _hasChanges: false,
      }))
    );
  }, [negocios]);

  // Detectar cambios en tarjeta
  const handleChange = (id, field, value) => {
    setLocalNegocios((prev) =>
      prev.map((n) =>
        n.id === id
          ? {
            ...n,
            [field]: value,
            _hasChanges:
              n._categoriaId !==
              (field === "_categoriaId" ? value : n._categoriaId) ||
              n._statusNegocio !==
              (field === "_statusNegocio" ? value : n._statusNegocio) ||
              n._modeloMonetizacion !==
              (field === "_modeloMonetizacion"
                ? value
                : n._modeloMonetizacion),
          }
          : n
      )
    );
  };

  // Actualizar negocio
  const handleUpdate = async (negocio) => {
    try {
      setUpdatingId(negocio.id); // Spinner solo para este negocio
      await updateNegocioAdmin(negocio.id, {
        categoriaId: negocio._categoriaId,
        statusNegocio: negocio._statusNegocio,
        modeloMonetizacion: negocio._modeloMonetizacion,
      });
      Swal.fire(
        "Actualizado ✅",
        "Negocio actualizado correctamente",
        "success"
      );
      getNegociosAdmin();
    } catch (error) {
      Swal.fire("Error ❌", error.message || "No se pudo actualizar", "error");
    } finally {
      setUpdatingId(null);
    }
  };

  // Eliminar negocio
  const handleDelete = async (id) => {
    const confirm = await Swal.fire({
      title: "¿Eliminar negocio?",
      text: "Esta acción no se puede deshacer",
      icon: "warning",
      showCancelButton: true,
      confirmButtonText: "Eliminar",
      cancelButtonText: "Cancelar",
    });
    if (confirm.isConfirmed) {
      try {
        setDeletingId(id); // Spinner solo para este negocio
        await deleteNegocioAdmin(id);
        Swal.fire("Eliminado ✅", "Negocio eliminado correctamente", "success");
        getNegociosAdmin();
      } catch (error) {
        Swal.fire("Error ❌", error.message || "No se pudo eliminar", "error");
      } finally {
        setDeletingId(null);
      }
    }
  };

  return (
    <div className="p-4 md:p-6 max-w-7xl mx-auto">
      <div className="flex flex-col md:flex-row justify-between items-center mb-8 gap-4">
        <h2 className="text-3xl font-bold text-white flex items-center gap-3">
          <span className="bg-blue-600 p-2 rounded-lg shadow-lg shadow-blue-500/30">
            <FaStore size={24} className="text-white" />
          </span>
          Negocios
          <span className="text-sm font-normal text-gray-400 bg-gray-800 px-3 py-1 rounded-full border border-gray-700">
            {totalNegocios} registrados
          </span>
        </h2>
      </div>

      {/* 🔍 Filtros */}
      <div className="bg-gray-800/50 backdrop-blur-sm p-4 rounded-2xl border border-gray-700/50 mb-8 shadow-xl">
        <div className="flex flex-col md:flex-row gap-4">
          {/* Buscador */}
          <form
            onSubmit={handleSearch}
            className="flex-1 flex items-center bg-gray-900/80 rounded-xl px-4 py-3 border border-gray-700 focus-within:border-blue-500 focus-within:ring-2 focus-within:ring-blue-500/20 transition-all group"
          >
            <FiSearch
              size={20}
              className="text-gray-400 group-focus-within:text-blue-500 transition-colors"
            />
            <input
              type="text"
              placeholder="Buscar negocio por nombre..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="flex-1 bg-transparent border-none outline-none text-white placeholder-gray-500 ml-3"
            />
            {search && (
              <button
                type="button"
                onClick={() => setSearch("")}
                className="text-gray-500 hover:text-white transition-colors"
              >
                <FiXCircle size={18} />
              </button>
            )}
            <button
              type="submit"
              disabled={loadingGet}
              className="ml-3 bg-blue-600 hover:bg-blue-700 text-white p-2 rounded-lg transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
            >
              <FiSearch size={18} />
            </button>
          </form>

          {/* Selects de filtro */}
          <div className="flex gap-2 overflow-x-auto pb-2 md:pb-0">
            <select
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
              className="bg-gray-900/80 text-gray-300 border border-gray-700 rounded-xl px-4 py-3 outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-500/20 transition-all cursor-pointer min-w-[160px]"
            >
              <option value="">Todos los estados</option>
              <option value="ACTIVO">Activos</option>
              <option value="PENDIENTE">Pendientes</option>
              <option value="BLOQUEADO">Bloqueados</option>
              <option value="SUSPENDIDO">Suspendidos</option>
            </select>

            <select
              value={categoriaFilter}
              onChange={(e) => setCategoriaFilter(e.target.value)}
              className="bg-gray-900/80 text-gray-300 border border-gray-700 rounded-xl px-4 py-3 outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-500/20 transition-all cursor-pointer min-w-[180px]"
            >
              <option value="">Todas las categorías</option>
              {categorias.map((cat) => (
                <option key={cat.id} value={cat.id}>
                  {capitalize(cat.nombre)}
                </option>
              ))}
            </select>

            {(query || statusFilter || categoriaFilter) && (
              <button
                type="button"
                onClick={handleClearAllFilters}
                className="flex items-center gap-2 px-4 py-3 bg-red-500/10 text-red-400 border border-red-500/20 rounded-xl hover:bg-red-500/20 transition-colors whitespace-nowrap"
              >
                <FiTrash2 size={16} />
                <span className="hidden md:inline">Limpiar</span>
              </button>
            )}
          </div>
        </div>
      </div>

      {/* Cargando */}
      {loadingGet && (
        <div className="flex justify-center items-center py-20">
          <CreatingPostAnimated message="Cargando negocios..." />
        </div>
      )}

      {/* Sin resultados */}
      {!loadingGet && !errorGet && negocios.length === 0 && (
        <div className="flex flex-col items-center justify-center py-20 text-gray-500 bg-gray-800/30 rounded-3xl border border-gray-700/50 border-dashed">
          <div className="bg-gray-800 p-4 rounded-full mb-4">
            <FaStore size={40} className="text-gray-600" />
          </div>
          <p className="text-lg font-medium">No se encontraron negocios</p>
          <p className="text-sm opacity-60 mt-1">
            Intenta ajustar los filtros de búsqueda
          </p>
        </div>
      )}

      {/* Lista de Negocios (Grid) */}
      {!loadingGet && !errorGet && negocios.length > 0 && (
        <motion.ul
          layout
          className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-2 xl:grid-cols-3 gap-6"
        >
          {localNegocios.map((n) => {
            const statusStyle = getStatusStyles(n._statusNegocio);
            const hasChanges = n._hasChanges;

            return (
              <motion.li
                key={n.id}
                layout
                initial={{ opacity: 0, scale: 0.95 }}
                animate={{ opacity: 1, scale: 1 }}
                transition={{ duration: 0.2 }}
                className="group bg-white rounded-2xl shadow-lg border border-gray-100 overflow-hidden hover:shadow-2xl hover:border-blue-200 transition-all duration-300 flex flex-col"
              >
                {/* HEAD: Banner + Imagen + Badge */}
                <div className="relative h-24 bg-gradient-to-r from-slate-800 to-slate-900">
                  <div className="absolute top-3 right-3 z-10">
                    <div
                      className={`${statusStyle.className} shadow-md backdrop-blur-md`}
                    >
                      {statusStyle.icon}
                      <span className="ml-1 text-[10px] tracking-wider uppercase">
                        {n._statusNegocio}
                      </span>
                    </div>
                  </div>
                  {/* Imagen de perfil del negocio */}
                  <div className="absolute -bottom-8 left-4 p-1 bg-white rounded-2xl shadow-md">
                    <img
                      src={n.imagenUrl || "/placeholder-business.png"}
                      alt={n.nombre}
                      onError={(e) =>
                      (e.target.src =
                        "https://via.placeholder.com/150?text=Negocio")
                      }
                      className="w-16 h-16 rounded-xl object-cover border border-gray-100 bg-gray-50"
                    />
                  </div>
                </div>

                {/* BODY */}
                <div className="pt-10 px-5 pb-5 flex-1 flex flex-col bg-white">
                  {/* Info Principal */}
                  <div className="mb-4">
                    <h3 className="text-lg font-bold text-gray-900 leading-tight group-hover:text-blue-600 transition-colors truncate">
                      {capitalize(n.nombre)}
                    </h3>
                    {n.latitud && n.longitud ? (
                      <a
                        href={`https://www.google.com/maps?q=${n.latitud},${n.longitud}`}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="flex items-center gap-1.5 mt-1 text-xs text-blue-600 hover:text-blue-800 transition-colors group/map w-fit"
                        title="Ver ubicación en Google Maps"
                      >
                        <FiMapPin
                          size={12}
                          className="shrink-0 group-hover/map:scale-110 transition-transform"
                        />
                        <span className="truncate hover:underline">
                          {n.direccionTexto || "Ver ubicación"}
                        </span>
                      </a>
                    ) : (
                      <div className="flex items-center gap-1.5 mt-1 text-gray-500 text-xs">
                        <FiMapPin size={12} className="shrink-0" />
                        <span className="truncate">
                          {n.direccionTexto || "Sin dirección registrada"}
                        </span>
                      </div>
                    )}
                  </div>

                  {/* Formulario Editable */}
                  <div className="grid grid-cols-2 gap-3 mb-4 p-3 bg-gray-50 rounded-xl border border-gray-100">
                    <div className="col-span-1">
                      <label className="text-[10px] font-bold text-gray-400 uppercase tracking-wider mb-1 block">
                        Categoría
                      </label>
                      <select
                        value={n._categoriaId}
                        onChange={(e) =>
                          handleChange(n.id, "_categoriaId", e.target.value)
                        }
                        className="w-full bg-transparent text-sm font-medium text-gray-700 border-b border-gray-200 focus:border-blue-500 outline-none pb-0.5 transition-colors cursor-pointer"
                      >
                        {categorias.map((cat) => (
                          <option key={cat.id} value={cat.id}>
                            {capitalize(cat.nombre)}
                          </option>
                        ))}
                      </select>
                    </div>

                    <div className="col-span-1">
                      <label className="text-[10px] font-bold text-gray-400 uppercase tracking-wider mb-1 block">
                        Modelo
                      </label>
                      <select
                        value={n._modeloMonetizacion}
                        onChange={(e) =>
                          handleChange(
                            n.id,
                            "_modeloMonetizacion",
                            e.target.value
                          )
                        }
                        className="w-full bg-transparent text-sm font-medium text-gray-700 border-b border-gray-200 focus:border-blue-500 outline-none pb-0.5 transition-colors cursor-pointer"
                      >
                        <option value="COMISION">Comisión</option>
                        <option value="SUSCRIPCION">Suscripción</option>
                      </select>
                    </div>

                    <div className="col-span-2">
                      <label className="text-[10px] font-bold text-gray-400 uppercase tracking-wider mb-1 block">
                        Estado
                      </label>
                      <select
                        value={n._statusNegocio}
                        onChange={(e) =>
                          handleChange(n.id, "_statusNegocio", e.target.value)
                        }
                        className="w-full bg-transparent text-sm font-medium text-gray-700 border-b border-gray-200 focus:border-blue-500 outline-none pb-0.5 transition-colors cursor-pointer"
                      >
                        <option value="ACTIVO">Activo</option>
                        <option value="PENDIENTE">Pendiente</option>
                        <option value="BLOQUEADO">Bloqueado</option>
                        <option value="SUSPENDIDO">Suspendido</option>
                      </select>
                    </div>
                  </div>

                  {/* Info Usuario */}
                  <div className="mt-auto flex items-center justify-between pt-3 border-t border-gray-100">
                    <div className="flex items-center gap-2">
                      <div className="w-8 h-8 rounded-full bg-blue-50 flex items-center justify-center text-blue-600">
                        <FiUser size={14} />
                      </div>
                      <div className="flex flex-col">
                        <span className="text-xs font-bold text-gray-800 truncate max-w-[100px]">
                          {capitalize(n.usuario?.name)}
                        </span>
                        <button
                          onClick={() => openWhatsApp(n.usuario?.whatsapp)}
                          className="text-[10px] text-green-600 hover:text-green-700 font-medium flex items-center gap-1 transition-colors"
                        >
                          <FiPhone size={10} />
                          {n.usuario?.whatsapp || "Sin cel."}
                        </button>
                      </div>
                    </div>
                    <div className="flex flex-col items-end gap-1">
                      <button
                        onClick={() => copyToClipboard(n.id, "ID Negocio")}
                        className="text-[10px] text-gray-400 hover:text-blue-600 transition-colors flex items-center gap-1 bg-gray-50 px-2 py-1 rounded-md"
                      >
                        ID: {n.id.slice(0, 8)}... <FiCopy size={10} />
                      </button>
                    </div>
                  </div>
                </div>

                {/* FOOTER: Acciones */}
                <div className="bg-gray-50 p-3 sm:px-5 flex items-center justify-between gap-3 border-t border-gray-100">
                  {n.statusNegocio === "ACTIVO" && (
                    <button
                      onClick={async () => {
                        try {
                          const msg = await toggleAbiertoCerradoAdmin(n.id);
                          Swal.fire({
                            title: "Actualizado",
                            text: msg,
                            icon: "success",
                            timer: 1500,
                            showConfirmButton: false,
                          });
                        } catch (error) {
                          Swal.fire("Error", error.message, "error");
                        }
                      }}
                      disabled={toggleStatus === "pending"}
                      className={`flex-1 flex justify-center items-center gap-2 py-2 px-3 rounded-lg text-xs font-bold transition-all ${n.estadoNegocio === "ABIERTO"
                        ? "bg-red-100 text-red-600 hover:bg-red-200"
                        : "bg-green-100 text-green-600 hover:bg-green-200"
                        }`}
                    >
                      {toggleStatus === "pending" ? (
                        <FiRefreshCw className="animate-spin" />
                      ) : n.estadoNegocio === "ABIERTO" ? (
                        <>
                          <FiToggleRight size={14} /> Cerrar
                        </>
                      ) : (
                        <>
                          <FiToggleLeft size={14} /> Abrir
                        </>
                      )}
                    </button>
                  )}

                  <div className="flex gap-2">
                    <button
                      disabled={!hasChanges || updatingId === n.id}
                      onClick={() => handleUpdate(n)}
                      className={`flex items-center gap-2 px-3 py-2 rounded-lg transition-all text-xs font-bold ${hasChanges
                        ? "bg-blue-600 text-white hover:bg-blue-700 shadow-md shadow-blue-500/30"
                        : "bg-gray-200 text-gray-400 cursor-not-allowed"
                        }`}
                      title={
                        hasChanges ? "Guardar cambios" : "No hay cambios pendientes"
                      }
                    >
                      {updatingId === n.id ? (
                        <Spinner className="w-4 h-4" />
                      ) : (
                        <FiRefreshCw size={14} />
                      )}
                      <span className="hidden sm:inline">Actualizar</span>
                    </button>

                    <button
                      disabled={deletingId === n.id}
                      onClick={() => handleDelete(n.id)}
                      className="flex items-center gap-2 px-3 py-2 rounded-lg bg-red-50 text-red-500 hover:bg-red-100 hover:text-red-600 transition-all text-xs font-bold"
                      title="Eliminar negocio"
                    >
                      {deletingId === n.id ? (
                        <Spinner className="w-4 h-4" />
                      ) : (
                        <FiTrash2 size={14} />
                      )}
                      <span className="hidden sm:inline">Eliminar</span>
                    </button>
                  </div>
                </div>
              </motion.li>
            );
          })}
        </motion.ul>
      )}

      {/* 🔽 Paginación Modernizada */}
      {!loadingGet && !errorGet && totalNegocios > 0 && (
        <div className="flex flex-col sm:flex-row justify-between items-center gap-4 mt-8 pt-6 border-t border-gray-700">
          <span className="text-sm text-gray-400">
            Mostrando {localNegocios.length} de {totalNegocios} negocios
          </span>

          <div className="flex items-center gap-2 bg-gray-800 p-1 rounded-xl shadow-inner">
            <button
              disabled={page === 1}
              onClick={() => setPage((p) => p - 1)}
              className="px-4 py-2 rounded-lg text-sm font-medium transition-colors disabled:opacity-30 disabled:cursor-not-allowed text-white hover:bg-gray-700"
            >
              Anterior
            </button>

            <div className="px-3 py-1 bg-gray-700 rounded-lg text-white font-mono text-sm min-w-[80px] text-center border border-gray-600">
              {page} / {Math.ceil(totalNegocios / limit) || 1}
            </div>

            <button
              disabled={page >= Math.ceil(totalNegocios / limit)}
              onClick={() => setPage((p) => p + 1)}
              className="px-4 py-2 rounded-lg text-sm font-medium transition-colors disabled:opacity-30 disabled:cursor-not-allowed text-white hover:bg-gray-700"
            >
              Siguiente
            </button>
          </div>
        </div>
      )}
    </div>
  );
};

export default NegociosAdminList;
