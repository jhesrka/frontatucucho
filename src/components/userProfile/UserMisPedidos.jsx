import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import Swal from "sweetalert2";
import {
  FaArrowLeft,
  FaMotorcycle,
  FaPhone,
  FaClock,
  FaStore,
  FaTimesCircle
} from "react-icons/fa";
import {
  FiCheckCircle,
  FiClock,
  FiXCircle,
  FiTruck,
  FiShoppingBag,
  FiCopy,
  FiTrash2,
} from "react-icons/fi";

import CreatingPostAnimated from "../../utils/CreatingPostAnimated";
import { useAuth, usePedidoStore } from "../../context";
import { capitalize } from "../../utils";

const formatCurrency = (n) =>
  typeof n === "number"
    ? n.toLocaleString("es-EC", { style: "currency", currency: "USD" })
    : `$${Number(n || 0).toFixed(2)}`;

const formatDate = (iso) =>
  new Date(iso).toLocaleString("es-EC", {
    year: "numeric",
    month: "short",
    day: "2-digit",
    hour: "2-digit",
    minute: "2-digit",
  });

const EstadoBadge = ({ estado }) => {
  const styles = {
    PENDIENTE: "bg-yellow-100 text-yellow-800 border-yellow-200",
    CONFIRMADO: "bg-blue-100 text-blue-800 border-blue-200",
    EN_CAMINO: "bg-purple-100 text-purple-800 border-purple-200",
    ENTREGADO: "bg-green-100 text-green-800 border-green-200",
    CANCELADO: "bg-red-100 text-red-800 border-red-200",
  };

  const labels = {
    PENDIENTE: "Pendiente",
    CONFIRMADO: "Confirmado",
    EN_CAMINO: "En Camino",
    ENTREGADO: "Entregado",
    CANCELADO: "Cancelado",
  };

  return (
    <span
      className={`px-3 py-1 rounded-full text-xs font-bold border ${styles[estado] || "bg-gray-100 text-gray-800 border-gray-200"
        }`}
    >
      {labels[estado] || estado}
    </span>
  );
};

const PaymentMethod = ({ type, isChangeRequested, comprobanteUrl }) => {
  const resolveImageUrl = (url) => {
    if (!url) return null;
    if (url.startsWith("http")) return url;
    const baseUrl = import.meta.env.VITE_API_URL || "http://localhost:3000";
    return `${baseUrl.replace(/\/$/, "")}/${url.replace(/^\//, "")}`;
  };

  const imageUrl = resolveImageUrl(comprobanteUrl);

  return (
    <div className="flex flex-col gap-2 text-sm text-gray-600 mt-2">
      <div className="flex items-center gap-2">
        <span className="font-semibold">Método de pago:</span>
        {type === "EFECTIVO" ? (
          <span className="flex items-center gap-1">
            💵 Efectivo {isChangeRequested && "(con vuelto)"}
          </span>
        ) : (
          <span className="flex items-center gap-1">
            🏦 Transferencia
          </span>
        )}
      </div>
      {type === "TRANSFERENCIA" && imageUrl && (
        <div className="mt-2 text-center">
          <p className="text-xs text-gray-400 mb-1">Comprobante de pago:</p>
          <img
            src={imageUrl}
            alt="Comprobante"
            className="w-full max-w-[200px] h-auto rounded-lg border border-gray-200 shadow-sm mx-auto object-cover"
            onError={(e) => {
              e.target.style.display = 'none';
            }}
          />
        </div>
      )}
    </div>
  );
};

function UserMisPedidos() {
  const navigate = useNavigate();
  const { user } = useAuth();
  const [currentPage, setCurrentPage] = useState(1);

  const {
    pedidos,
    loadingGet,
    getPedidosByCliente,
    pagination,
    eliminarPedido,
    loadingDelete,
  } = usePedidoStore();

  const handleEliminarPedido = async (pedidoId) => {
    const confirm = await Swal.fire({
      title: "¿Eliminar pedido?",
      text: "Solo puedes eliminar pedidos pendientes.",
      icon: "warning",
      showCancelButton: true,
      confirmButtonColor: "#d33",
      cancelButtonColor: "#3085d6",
      confirmButtonText: "Sí, eliminar",
      cancelButtonText: "Cancelar",
    });

    if (confirm.isConfirmed) {
      try {
        await eliminarPedido(user.id, pedidoId);
        Swal.fire(
          "Eliminado",
          "Tu pedido fue eliminado correctamente",
          "success"
        );
        getPedidosByCliente(user.id, currentPage);
      } catch (err) {
        Swal.fire(
          "Error",
          err.message || "No se pudo eliminar el pedido",
          "error"
        );
      }
    }
  };

  useEffect(() => {
    if (user?.id) getPedidosByCliente(user.id, currentPage);
  }, [user?.id, currentPage]);

  return (
    <div className="bg-gray-50 min-h-screen pb-12">
      <div className="px-4 py-6 max-w-3xl mx-auto">
        <div className="flex items-center mb-6">
          <button
            onClick={() => navigate(-1)}
            className="p-2 mr-3 rounded-full hover:bg-gray-200 transition text-gray-600"
          >
            <FaArrowLeft />
          </button>
          <h2 className="text-2xl font-bold text-gray-800 flex items-center gap-2">
            <FiShoppingBag className="text-blue-600" /> Mis Pedidos
          </h2>
        </div>

        {loadingGet ? (
          <CreatingPostAnimated message="Cargando pedidos..." />
        ) : pedidos.length === 0 ? (
          <div className="text-center py-12 bg-white rounded-xl shadow-sm border border-gray-100">
            <div className="bg-gray-50 w-20 h-20 rounded-full flex items-center justify-center mx-auto mb-4 text-3xl">
              🧺
            </div>
            <p className="text-gray-500 font-medium">Aún no tienes pedidos registrados.</p>
          </div>
        ) : (
          <div className="space-y-6">
            {pedidos.map((p) => (
              <div
                key={p.id}
                className="bg-white rounded-xl border border-gray-100 shadow-sm hover:shadow-md transition-shadow duration-200 overflow-hidden"
              >
                {/* HEADER: Negocio + Estado */}
                <div className="p-4 border-b border-gray-50 flex justify-between items-start bg-gray-50/50">
                  <div>
                    <h3 className="font-bold text-lg text-gray-900 leading-tight">
                      {capitalize(p?.negocio?.nombre) || "Negocio Desconocido"}
                    </h3>
                    <div className="flex items-center gap-2 mt-1 text-xs text-gray-500 font-mono">
                      <span>#{p.id.slice(-4)}</span>
                      <button
                        onClick={() => {
                          navigator.clipboard.writeText(p.id);
                          const Toast = Swal.mixin({
                            toast: true,
                            position: "top-end",
                            showConfirmButton: false,
                            timer: 1500,
                            timerProgressBar: true,
                          });
                          Toast.fire({
                            icon: "success",
                            title: "ID copiado"
                          });
                        }}
                        className="text-blue-600 hover:text-blue-800 flex items-center gap-1 bg-blue-50 px-2 py-0.5 rounded transition"
                        title="Copiar ID completo"
                      >
                        <FiCopy size={10} /> Copiar
                      </button>
                    </div>
                  </div>
                  <EstadoBadge estado={p.estado} />
                </div>

                {/* BODY: Info + Productos */}
                <div className="p-5 space-y-4">

                  {/* Fecha */}
                  <div className="flex items-center gap-2 text-sm text-gray-500 mb-2">
                    <FiClock className="text-gray-400" />
                    <span>{formatDate(p.fecha)}</span>
                  </div>

                  {/* Lista Productos */}
                  <div className="space-y-3">
                    <p className="text-xs font-bold text-gray-400 uppercase tracking-wider mb-1">Productos</p>
                    {p.productos?.map((pp) => (
                      <div key={pp.id} className="flex justify-between items-start text-sm">
                        <div className="flex-1 pr-4">
                          <div className="flex items-baseline gap-2">
                            <span className="font-mono text-xs text-gray-400">#{pp.productoId?.slice(-4)}</span>
                            <span className="text-gray-800 font-medium">
                              {pp.nombre || "Producto"}
                            </span>
                            <span className="text-gray-500 text-xs">× {pp.cantidad}</span>
                          </div>
                        </div>
                        <span className="font-semibold text-gray-700">{formatCurrency(pp.subtotal)}</span>
                      </div>
                    ))}
                  </div>

                  <hr className="border-dashed border-gray-200 my-2" />

                  {/* Totales */}
                  <div className="space-y-1 text-sm">
                    {p.costoEnvio !== undefined && (
                      <div className="flex justify-between text-gray-600">
                        <span>Envío</span>
                        <span>{formatCurrency(p.costoEnvio)}</span>
                      </div>
                    )}
                    <div className="flex justify-between items-center text-lg font-bold text-gray-900 mt-2">
                      <span>Total</span>
                      <span className="text-blue-600">{formatCurrency(p.total)}</span>
                    </div>
                  </div>

                  {/* Método de Pago */}
                  <div className="bg-gray-50 p-3 rounded-lg border border-gray-100">
                    <PaymentMethod
                      type={p.metodoPago || "EFECTIVO"}
                      isChangeRequested={p.vuelto}
                      comprobanteUrl={p.comprobantePagoUrl}
                    />
                  </div>

                  {/* INFO MOTORIZADO (LÓGICA PRIORITARIA) */}
                  <div className="border-t border-gray-100 pt-3 mt-3">
                    {p.motorizado ? (
                      /* 1. SI HAY MOTORIZADO: MOSTRAR SIEMPRE */
                      <div className="flex items-start gap-3 bg-blue-50 p-3 rounded-lg border border-blue-100">
                        <div className="p-2 bg-blue-100 rounded-full text-blue-600">
                          <FaMotorcycle size={20} />
                        </div>
                        <div className="flex-1">
                          <p className="text-sm font-bold text-gray-800">
                            Motorizado Asignado
                          </p>
                          <div className="text-sm text-gray-600 mt-1">
                            <p className="font-medium">
                              {p.motorizado.name} {p.motorizado.surname}
                            </p>
                            {p.motorizado.placa && (
                              <p className="text-xs text-gray-500 mt-0.5">
                                Placa: <span className="font-mono bg-white px-1 rounded border">{p.motorizado.placa}</span>
                              </p>
                            )}
                            {["PREPARANDO", "EN_CAMINO"].includes(p.estado) && (
                              <a
                                href={`tel:${p.motorizado.whatsapp || p.motorizado.telefono}`}
                                className="inline-flex items-center gap-1 text-blue-600 hover:text-blue-800 font-medium mt-2 text-xs"
                              >
                                <FaPhone size={10} /> Contactar
                              </a>
                            )}
                          </div>
                        </div>
                      </div>
                    ) : (
                      /* 2. SI NO HAY MOTORIZADO: MENSAJES SEGÚN ESTADO */
                      <div className="flex items-center gap-2 text-sm text-gray-500 italic p-3 bg-gray-50 rounded-lg border border-gray-100">
                        <span className="flex-shrink-0">
                          {p.estado === "PENDIENTE" && <FaClock className="text-yellow-500" />}
                          {p.estado === "PREPARANDO" && <FaStore className="text-orange-500" />}
                          {p.estado === "CANCELADO" && <FaTimesCircle className="text-red-500" />}
                          {/* Fallback default icon */}
                          {!["PENDIENTE", "PREPARANDO", "CANCELADO"].includes(p.estado) && <FaMotorcycle className="text-gray-400" />}
                        </span>
                        <span>
                          {p.estado === "PENDIENTE" && "Esperando aceptación del negocio"}
                          {p.estado === "PREPARANDO" && "Pedido en preparación"}
                          {p.estado === "CANCELADO" && "Pedido cancelado sin asignación"}
                          {/* Fallback msg */}
                          {!["PENDIENTE", "PREPARANDO", "CANCELADO"].includes(p.estado) && "Procesando pedido..."}
                        </span>
                      </div>
                    )}
                  </div>

                  {/* Botón Eliminar (Solo pendientes) */}
                  {p.estado === "PENDIENTE" && (
                    <div className="pt-2 flex justify-end">
                      <button
                        onClick={() => handleEliminarPedido(p.id)}
                        disabled={loadingDelete}
                        className="text-red-500 text-xs hover:text-red-700 hover:bg-red-50 px-3 py-1.5 rounded transition flex items-center gap-1 font-medium"
                      >
                        <FiTrash2 /> {loadingDelete ? "Eliminando..." : "Cancelar Pedido"}
                      </button>
                    </div>
                  )}

                </div>
              </div>
            ))}
          </div>
        )}

        {pagination?.totalPages > 1 && (
          <div className="flex justify-center mt-8 gap-3">
            <button
              onClick={() => setCurrentPage((p) => Math.max(1, p - 1))}
              disabled={currentPage === 1}
              className="px-4 py-2 bg-white border border-gray-300 rounded-lg text-sm text-gray-700 shadow-sm hover:bg-gray-50 disabled:opacity-50 disabled:cursor-not-allowed"
            >
              Anterior
            </button>
            <span className="flex items-center px-4 py-2 bg-white border border-gray-300 rounded-lg text-sm font-medium text-gray-700 shadow-sm">
              {pagination.page} / {pagination.totalPages}
            </span>
            <button
              onClick={() =>
                setCurrentPage((p) => Math.min(pagination.totalPages, p + 1))
              }
              disabled={currentPage === pagination.totalPages}
              className="px-4 py-2 bg-white border border-gray-300 rounded-lg text-sm text-gray-700 shadow-sm hover:bg-gray-50 disabled:opacity-50 disabled:cursor-not-allowed"
            >
              Siguiente
            </button>
          </div>
        )}
      </div>
    </div>
  );
}

export default UserMisPedidos;
