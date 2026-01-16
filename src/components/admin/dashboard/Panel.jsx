import { useEffect, useState } from "react";
import { useAdminDashboardStore } from "../../../context/admin/useAdminDashboardStore";
import Spinner from "../../../utils/Spinner";
import {
  FaMoneyBillWave,
  FaShoppingCart,
  FaUsers,
  FaStore,
  FaMotorcycle,
  FaExclamationTriangle,
  FaClipboardList,
  FaChartLine,
  FaHistory,
} from "react-icons/fa";
import { MdPayment, MdDeliveryDining } from "react-icons/md";

const MetricCard = ({ title, value, subtext, icon: Icon, colorClass }) => (
  <div className="bg-white rounded-xl shadow-lg p-6 flex items-center justify-between border-l-4 border-transparent hover:border-blue-500 transition-all">
    <div>
      <p className="text-gray-500 text-sm font-semibold uppercase">{title}</p>
      <h3 className="text-3xl font-bold text-gray-800 my-1">{value}</h3>
      {subtext && <p className="text-xs text-gray-400">{subtext}</p>}
    </div>
    <div className={`p-4 rounded-full ${colorClass} text-white text-2xl shadow-md`}>
      <Icon />
    </div>
  </div>
);

const SectionHeader = ({ title, icon: Icon }) => (
  <h2 className="text-xl font-bold text-white flex items-center gap-2 mb-4 mt-8 bg-slate-800 p-3 rounded-lg shadow-sm w-fit">
    <Icon className="text-yellow-400" />
    {title}
  </h2>
);

const ActivityItem = ({ item }) => {
  const isOrder = item.type === "ORDER";
  return (
    <div className="flex gap-4 items-start p-3 border-b border-gray-100 last:border-0 hover:bg-gray-50 transition">
      <div
        className={`mt-1 p-2 rounded-full text-white ${isOrder ? "bg-green-500" : "bg-blue-500"
          }`}
      >
        {isOrder ? <FaShoppingCart size={12} /> : <FaClipboardList size={12} />}
      </div>
      <div>
        <p className="text-sm font-medium text-gray-800">{item.text}</p>
        <p className="text-xs text-gray-400">
          {new Date(item.date).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
          {item.status && (
            <span
              className={`ml-2 px-2 py-0.5 rounded-full text-[10px] ${item.status === "ENTREGADO"
                ? "bg-green-100 text-green-700"
                : "bg-yellow-100 text-yellow-700"
                }`}
            >
              {item.status}
            </span>
          )}
        </p>
      </div>
    </div>
  );
};

export default function Panel() {
  const { stats, loading, error, fetchStats } = useAdminDashboardStore();

  useEffect(() => {
    fetchStats();
    // Opcional: Polling cada 60s
    const interval = setInterval(fetchStats, 60000);
    return () => clearInterval(interval);
  }, []);

  const [isRefreshing, setIsRefreshing] = useState(false);

  const handleRefresh = async () => {
    setIsRefreshing(true);
    // Minimo tiempo de carga visual para feedback
    await Promise.all([
      fetchStats(),
      new Promise(resolve => setTimeout(resolve, 800))
    ]);
    setIsRefreshing(false);
  };

  if (loading && !stats) return <div className="h-screen flex items-center justify-center"><Spinner /></div>;
  if (error) return <div className="p-8 text-center text-red-500 bg-white rounded-xl shadow">⚠️ {error}</div>;
  if (!stats) return null;

  const { financials, pedidos, negocios, motorizados, usuarios, activityFeed } = stats;

  return (
    <div className="p-6 max-w-[1600px] mx-auto pb-20">

      {/* HEADER */}
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center mb-8 gap-4">
        <div>
          <h1 className="text-3xl font-extrabold text-white">Dashboard Administrativo</h1>
          <p className="text-slate-300">Resumen de operaciones en tiempo real</p>
        </div>
        <button
          onClick={handleRefresh}
          disabled={isRefreshing}
          className={`px-4 py-2 rounded-lg shadow flex items-center gap-2 transition font-medium ${isRefreshing
            ? "bg-blue-400 text-white cursor-not-allowed"
            : "bg-blue-600 hover:bg-blue-500 text-white"
            }`}
        >
          <FaHistory className={isRefreshing ? "animate-spin" : ""} />
          {isRefreshing ? "Actualizando..." : "Actualizar"}
        </button>
      </div>

      {/* BLOQUE 1: RESUMEN GENERAL (INGRESOS PRINCIPAL) */}
      <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-4 gap-6 mb-8">
        <MetricCard
          title="Ingresos Hoy (App)"
          value={`$${financials.ingresosAppTotal}`}
          subtext="Suscripciones + Stories"
          icon={FaMoneyBillWave}
          colorClass="bg-purple-600"
        />
        <MetricCard
          title="Ingresos Hoy (Delivery)"
          value={`$${financials.ingresosDeliveryTotal}`}
          subtext="Comisiones Productos + Envío"
          icon={MdDeliveryDining}
          colorClass="bg-green-600"
        />
        <MetricCard
          title="Pedidos Hoy"
          value={pedidos.total}
          subtext={`${pedidos.entregados} Entregados`}
          icon={FaShoppingCart}
          colorClass="bg-blue-600"
        />
        <MetricCard
          title="Motorizados"
          value={motorizados.activos}
          subtext="Activos ahora"
          icon={FaMotorcycle}
          colorClass="bg-orange-500"
        />
      </div>

      <div className="grid grid-cols-1 xl:grid-cols-3 gap-6">

        {/* COLUMNA IZQUIERDA (2/3) */}
        <div className="xl:col-span-2 space-y-6">

          {/* BLOQUE 2: OPERACIÓN DIARIA */}
          <div className="bg-white rounded-xl shadow-lg p-6">
            <div className="flex items-center gap-2 mb-6 border-b pb-2">
              <FaShoppingCart className="text-blue-600" />
              <h3 className="text-lg font-bold text-gray-800">Operación de Pedidos</h3>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
              {/* Status Breakdown */}
              <div className="space-y-3">
                <p className="text-sm font-semibold text-gray-500 mb-2">Estado Actual</p>
                <div className="flex justify-between items-center p-2 bg-yellow-50 rounded text-yellow-800">
                  <span>⏳ Pendientes</span>
                  <span className="font-bold">{pedidos.pendientes}</span>
                </div>
                <div className="flex justify-between items-center p-2 bg-blue-50 rounded text-blue-800">
                  <span>🍳 Preparando</span>
                  <span className="font-bold">{pedidos.preparando}</span>
                </div>
                <div className="flex justify-between items-center p-2 bg-orange-50 rounded text-orange-800">
                  <span>🛵 En Camino</span>
                  <span className="font-bold">{pedidos.enCamino}</span>
                </div>
                <div className="flex justify-between items-center p-2 bg-red-50 rounded text-red-800">
                  <span>❌ Cancelados</span>
                  <span className="font-bold">{pedidos.cancelados}</span>
                </div>
              </div>

              {/* Payment Types */}
              <div className="space-y-3 h-full flex flex-col">
                <p className="text-sm font-semibold text-gray-500 mb-2">Métodos de Pago</p>
                <div className="grid grid-cols-1 lg:grid-cols-2 gap-4 h-full">
                  <div className="w-full bg-green-50 p-4 rounded-lg flex flex-col items-center justify-center border border-green-100 min-h-[100px]">
                    <FaMoneyBillWave className="text-green-500 text-2xl mb-1" />
                    <span className="font-bold text-xl text-gray-800">{pedidos.efectivo}</span>
                    <span className="text-xs text-gray-500">Efectivo</span>
                  </div>
                  <div className="w-full bg-blue-50 p-4 rounded-lg flex flex-col items-center justify-center border border-blue-100 min-h-[100px]">
                    <MdPayment className="text-blue-500 text-2xl mb-1" />
                    <span className="font-bold text-xl text-gray-800">{pedidos.transferencia}</span>
                    <span className="text-xs text-gray-500">Transferencia</span>
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* BLOQUE 3: DETALLE FINANCIERO */}
          <div className="bg-white rounded-xl shadow-lg p-6">
            <div className="flex items-center gap-2 mb-6 border-b pb-2">
              <FaChartLine className="text-green-600" />
              <h3 className="text-lg font-bold text-gray-800">Desglose de Ingresos (Hoy)</h3>
            </div>
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
              <div className="p-4 rounded-lg bg-green-50 border border-green-100">
                <p className="text-xs text-gray-500 mb-1">Com. Productos</p>
                <p className="text-lg font-bold text-green-700">${financials.details.comisionProductos}</p>
              </div>
              <div className="p-4 rounded-lg bg-orange-50 border border-orange-100">
                <p className="text-xs text-gray-500 mb-1">Com. Domicilios</p>
                <p className="text-lg font-bold text-orange-700">${financials.details.comisionDomicilios}</p>
              </div>
              <div className="p-4 rounded-lg bg-purple-50 border border-purple-100">
                <p className="text-xs text-gray-500 mb-1">Suscripciones</p>
                <p className="text-lg font-bold text-purple-700">${financials.details.suscripciones}</p>
              </div>
              <div className="p-4 rounded-lg bg-pink-50 border border-pink-100">
                <p className="text-xs text-gray-500 mb-1">Stories Activ.</p>
                <p className="text-lg font-bold text-pink-700">${financials.details.stories}</p>
              </div>
            </div>
          </div>

        </div>

        {/* COLUMNA DERECHA (1/3) */}
        <div className="space-y-6">

          {/* LOGÍSTICA (NUEVO) */}
          <div className="bg-white rounded-xl shadow-lg p-6">
            <div className="flex items-center gap-2 mb-4 border-b pb-2">
              <FaMotorcycle className="text-orange-500" />
              <h3 className="text-lg font-bold text-gray-800">Logística</h3>
            </div>

            <div className="mb-4 text-center p-3 bg-orange-50 rounded-lg border border-orange-100">
              <span className="block text-3xl font-extrabold text-orange-600">{stats.logistics?.availableCount || 0}</span>
              <span className="text-sm font-semibold text-gray-600">motorizados disponibles</span>
            </div>

            <div className="space-y-3 max-h-[300px] overflow-y-auto custom-scrollbar">
              {stats.logistics?.list?.length > 0 ? (
                stats.logistics.list.map((moto) => {
                  // Calcular tiempo disponible
                  const availableTime = moto.availableSince ? new Date(moto.availableSince) : new Date();
                  const now = new Date();
                  const diffMs = now - availableTime;
                  const diffMins = Math.floor(diffMs / 60000);
                  const diffHours = Math.floor(diffMins / 60);
                  const remainingMins = diffMins % 60;
                  const timeText = diffHours > 0 ? `${diffHours}h ${remainingMins}m` : `${diffMins} min`;

                  return (
                    <div key={moto.id} className="flex justify-between items-center p-3 bg-gray-50 rounded border border-gray-100 hover:bg-white hover:shadow-md transition">
                      <div>
                        <p className="font-bold text-gray-800 text-sm">{moto.name}</p>
                        <p className="text-xs text-gray-500">{moto.phone}</p>
                      </div>
                      <div className="text-right">
                        <span className="block text-xs font-bold text-green-600 bg-green-100 px-2 py-0.5 rounded-full mb-1">
                          Disponible
                        </span>
                        <p className="text-xs text-gray-400">Hace {timeText}</p>
                      </div>
                    </div>
                  );
                })
              ) : (
                <p className="text-center text-sm text-gray-400 py-4">No hay motorizados disponibles</p>
              )}
            </div>
          </div>

          {/* ALERTAS NEGOCIOS */}
          <div className="bg-white rounded-xl shadow-lg p-6">
            <div className="flex items-center gap-2 mb-4 border-b pb-2">
              <FaStore className="text-blue-500" />
              <h3 className="text-lg font-bold text-gray-800">Estado Negocios</h3>
            </div>
            <div className="space-y-4">
              <div className="flex justify-between items-center">
                <span className="text-sm text-gray-600">🆕 Nuevos hoy</span>
                <span className="bg-blue-100 text-blue-800 text-xs font-bold px-2 py-1 rounded-full">{negocios.nuevosHoy}</span>
              </div>
              <div className="flex justify-between items-center">
                <div className="flex items-center gap-2">
                  <FaExclamationTriangle className="text-red-500" />
                  <span className="text-sm text-gray-600">Inactivos / Susp.</span>
                </div>
                <span className="bg-red-100 text-red-800 text-xs font-bold px-2 py-1 rounded-full">{negocios.inactivos}</span>
              </div>
            </div>
          </div>

          {/* ACTIVIDAD RECIENTE */}
          <div className="bg-white rounded-xl shadow-lg p-6 max-h-[500px] overflow-y-auto custom-scrollbar">
            <div className="flex items-center gap-2 mb-4 border-b pb-2 sticky top-0 bg-white">
              <FaHistory className="text-gray-500" />
              <h3 className="text-lg font-bold text-gray-800">Actividad Reciente</h3>
            </div>
            <div>
              {activityFeed.length > 0 ? (
                activityFeed.map((item) => (
                  <ActivityItem key={`${item.type}-${item.id}`} item={item} />
                ))
              ) : (
                <p className="text-gray-400 text-center text-sm py-4">Sin actividad reciente</p>
              )}
            </div>
          </div>

        </div>
      </div>
    </div>
  );
}
