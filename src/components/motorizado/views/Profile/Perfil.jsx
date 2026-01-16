// src/components/motorizado/views/Profile/Perfil.jsx
import { useEffect } from "react";
import Swal from "sweetalert2";
import { useAuthMotorizadoLogin } from "../../../../context/motorizado/AuthMotorizadoLogin";
import { capitalize } from "../../../../utils/textUtils";
import Spinner from "../../../../utils/Spinner";

// 🔹 estados centralizados
import {
  ESTADO_TRABAJO_CONFIG,
  ESTADO_TRABAJO_DEFAULT,
  ESTADO_CUENTA_CONFIG,
} from "../../../../constants/motorizadoStates";

function Perfil() {
  // 🔹 acciones
  const logoutMotorizado = useAuthMotorizadoLogin(
    (state) => state.logoutMotorizado
  );

  const fetchMotorizadoFull = useAuthMotorizadoLogin(
    (state) => state.fetchMotorizadoFull
  );

  // 🔹 estados del logout
  const logoutMotorizadoStatus = useAuthMotorizadoLogin(
    (state) => state.logoutMotorizadoStatus
  );
  const logoutMotorizadoError = useAuthMotorizadoLogin(
    (state) => state.logoutMotorizadoError
  );

  // 🔹 perfil
  const usermotorizado = useAuthMotorizadoLogin(
    (state) => state.motorizadoFull
  );

  const motorizadoFullStatus = useAuthMotorizadoLogin(
    (state) => state.motorizadoFullStatus
  );

  const isLoadingLogout = logoutMotorizadoStatus === "pending";
  const isLoadingPerfil = motorizadoFullStatus === "pending";

  // 🔹 configuración de estado de trabajo (con fallback)
  const estadoTrabajoConfig =
    ESTADO_TRABAJO_CONFIG[usermotorizado?.estadoTrabajo] ||
    ESTADO_TRABAJO_DEFAULT;

  const EstadoTrabajoIcon = estadoTrabajoConfig.icon;

  // 🔹 configuración de estado de cuenta
  const estadoCuentaConfig = ESTADO_CUENTA_CONFIG[usermotorizado?.estadoCuenta];
  const EstadoCuentaIcon = estadoCuentaConfig?.icon;

  // 🔒 bloqueo real basado en config
  const estaBloqueado = estadoTrabajoConfig.bloquea;

  // 🔹 cargar perfil
  useEffect(() => {
    fetchMotorizadoFull();
  }, [fetchMotorizadoFull]);

  const handleLogout = async () => {
    if (estaBloqueado) {
      Swal.fire({
        icon: "warning",
        title: "No puedes cerrar sesión",
        text: "Debes finalizar el pedido antes de cerrar sesión",
        confirmButtonColor: "#f59e0b",
      });
      return;
    }

    await logoutMotorizado();
  };

  // ❌ error backend
  useEffect(() => {
    if (logoutMotorizadoStatus === "rejected" && logoutMotorizadoError) {
      Swal.fire({
        icon: "error",
        title: "No se pudo cerrar sesión",
        text: logoutMotorizadoError,
        confirmButtonColor: "#d33",
      });
    }
  }, [logoutMotorizadoStatus, logoutMotorizadoError]);

  // ⏳ loading perfil
  if (isLoadingPerfil) {
    return (
      <div className="flex items-center justify-center min-h-screen bg-gray-100">
        <Spinner />
      </div>
    );
  }

  return (
    <div className="px-2 bg-gray-100 min-h-full">
      <h2 className="text-2xl font-bold text-gray-800 justify-center flex my-3">
        Mi Perfil y Ajustes
      </h2>

      {/* Tarjeta de Perfil */}
      <div className="bg-white px-4 py-5 rounded-xl shadow-lg mb-6 flex items-center">
        <div className="flex-1">
          <h3 className="text-xl font-bold text-gray-900 text-center">
            {capitalize(usermotorizado?.name)}{" "}
            {capitalize(usermotorizado?.surname)}
          </h3>

          <p className="mt-2 text-sm text-gray-700">
            Estado de trabajo:{" "}
            <span className={estadoTrabajoConfig.className}>
              <EstadoTrabajoIcon className="text-sm" />
              {estadoTrabajoConfig.label}
            </span>
          </p>

          <p className="mt-2 text-sm text-gray-700">
            Cuenta:{" "}
            <span
              className={`inline-flex items-center gap-1 ${
                estadoCuentaConfig?.className || "text-gray-500"
              }`}
            >
              {EstadoCuentaIcon && <EstadoCuentaIcon className="text-sm" />}
              {estadoCuentaConfig?.label || "Estado de cuenta desconocido"}
            </span>
          </p>

          <p className="text-sm text-gray-600 mt-1">
            WhatsApp: {usermotorizado?.whatsapp || "No registrado"}
          </p>
        </div>
      </div>

      {/* Indicador quiere trabajar */}
      <div className="bg-white p-4 rounded-xl shadow mb-6">
        <p className="text-sm text-gray-700">
          Disponibilidad:
          <span
            className={`ml-2 font-semibold ${
              usermotorizado?.quiereTrabajar ? "text-green-600" : "text-red-600"
            }`}
          >
            {usermotorizado?.quiereTrabajar
              ? "Disponible para recibir pedidos"
              : "No disponible para pedidos"}
          </span>
        </p>
      </div>

      {/* Sección de Opciones */}
      <div className="bg-white rounded-xl shadow-lg overflow-hidden">
        <div className="p-4 border-b border-gray-100 flex justify-between items-center hover:bg-gray-50 cursor-pointer">
          <span className="font-medium text-gray-700">
            Editar Información Personal
          </span>
          <span className="text-lg text-gray-400">➡️</span>
        </div>
        <div className="p-4 border-b border-gray-100 flex justify-between items-center hover:bg-gray-50 cursor-pointer">
          <span className="font-medium text-gray-700">
            Documentación y Vehículo
          </span>
          <span className="text-lg text-gray-400">📄</span>
        </div>
        <div className="p-4 border-b border-gray-100 flex justify-between items-center hover:bg-gray-50 cursor-pointer">
          <span className="font-medium text-gray-700">
            Ajustes de Notificaciones
          </span>
          <span className="text-lg text-gray-400">🔔</span>
        </div>
        <div className="p-4 flex justify-between items-center hover:bg-gray-50 cursor-pointer">
          <span className="font-medium text-gray-700">Soporte y Ayuda</span>
          <span className="text-lg text-gray-400">❓</span>
        </div>
      </div>

      {/* Botón Logout */}
      <div className="mt-8">
        <button
          onClick={handleLogout}
          disabled={isLoadingLogout || estaBloqueado}
          className={`btn-eliminar mx-auto ${
            isLoadingLogout || estaBloqueado
              ? "opacity-60 cursor-not-allowed"
              : ""
          }`}
        >
          {estaBloqueado
            ? "Finaliza el pedido para cerrar sesión"
            : isLoadingLogout
            ? "Cerrando sesión..."
            : "Cerrar Sesión"}
        </button>
      </div>

      <div className="h-16"></div>
    </div>
  );
}

export default Perfil;
