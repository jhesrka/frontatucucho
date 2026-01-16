// SubscriptionPlans.jsx (solo BASIC, estilo tipo "card" con precio promocional + precio real)
import { useEffect, useMemo, useRef, useState } from "react";
import Swal from "sweetalert2";
import { useSubscriptions } from "../../../context";
import {
  MdAlarm,
  MdEvent,
  MdInfo,
  MdCheckCircle,
  MdWorkspacePremium,
} from "react-icons/md";
import Spinner from "../../../utils/Spinner";
import { useNavigate } from "react-router-dom"; // ← CORRECTO

const STATUS_COLORS = {
  ACTIVA: "bg-green-600",
  EXPIRADA: "bg-red-600",
  PENDIENTE: "bg-yellow-600",
  NO_SUBSCRIPTION: "bg-gray-600",
};

const PROMO_PRICE = 1.0; // Precio promocional
const REAL_PRICE = 6.99; // Precio real

function formatDT(dt) {
  try {
    return new Date(dt).toLocaleString("es-EC", {
      dateStyle: "medium",
      timeStyle: "short",
    });
  } catch {
    return "—";
  }
}

function diffParts(end) {
  const ms = new Date(end).getTime() - Date.now();
  const clamped = Math.max(ms, 0);
  const totalSec = Math.floor(clamped / 1000);
  const days = Math.floor(totalSec / 86400);
  const hours = Math.floor((totalSec % 86400) / 3600);
  const minutes = Math.floor((totalSec % 3600) / 60);
  const seconds = totalSec % 60;
  return { days, hours, minutes, seconds, msLeft: clamped };
}

function cycleProgress(start, end) {
  const s = new Date(start).getTime();
  const e = new Date(end).getTime();
  const now = Date.now();
  if (!s || !e || e <= s) return 0;
  const pct = ((now - s) / (e - s)) * 100;
  return Math.min(100, Math.max(0, pct));
}

const SubscriptionPlans = () => {
  const navigate = useNavigate(); // ← dentro del componente

  // Acciones/estado desde el contexto
  const {
    loadingGetStatus,
    loadingActivate,
    errorActivate,
    subscriptionStatus,
    currentSubscription,
    getSubscriptionStatus,
    activateOrRenewSubscription,
  } = useSubscriptions();

  // Al montar: traer inmediatamente el estado + fechas
  useEffect(() => {
    getSubscriptionStatus();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // Ticker para countdown
  const [tick, setTick] = useState(0);
  const intervalRef = useRef(null);
  useEffect(() => {
    if (currentSubscription?.endDate) {
      intervalRef.current = setInterval(() => setTick((t) => t + 1), 1000);
      return () => clearInterval(intervalRef.current);
    }
  }, [currentSubscription?.endDate]);

  const timeLeft = useMemo(() => {
    if (!currentSubscription?.endDate) return null;
    return diffParts(currentSubscription.endDate);
  }, [currentSubscription?.endDate, tick]);

  const progressPct = useMemo(() => {
    if (!currentSubscription?.startDate || !currentSubscription?.endDate)
      return null;
    return cycleProgress(
      currentSubscription.startDate,
      currentSubscription.endDate
    );
  }, [currentSubscription?.startDate, currentSubscription?.endDate, tick]);

  const statusColor =
    STATUS_COLORS[subscriptionStatus] || STATUS_COLORS.NO_SUBSCRIPTION;

  const lowDays = timeLeft?.days ?? 0;
  const daysBadge =
    lowDays <= 3
      ? "bg-red-500"
      : lowDays <= 10
      ? "bg-yellow-600"
      : "bg-green-600";

  const savings = Math.max(REAL_PRICE - PROMO_PRICE, 0);

  // Navegaciones internas (ya NO se pasan como props)
  const goToContenido = () => navigate("/contenido", { replace: true });
  const goToSaldo = () => navigate("/saldo");

  const handleActivate = async () => {
    const confirm = await Swal.fire({
      title: "¿Activar suscripción BASIC?",
      html: `Se descontará <b>$${PROMO_PRICE.toFixed(
        2
      )}</b> de tu wallet ahora mismo.<br/><small>Duración: 30 días calendario*</small>`,
      icon: "warning",
      showCancelButton: true,
      confirmButtonText: "Sí, activar",
      cancelButtonText: "Cancelar",
      customClass: { confirmButton: "btn", cancelButton: "btn-cancelar" },
      reverseButtons: true,
    });
    if (!confirm.isConfirmed) return;

    try {
      await activateOrRenewSubscription();
      await getSubscriptionStatus(); // refresca estado y fechas

      await Swal.fire({
        icon: "success",
        title: "¡Suscripción activada!",
        text: "Tu plan BASIC está activo.",
        confirmButtonText: "OK",
        customClass: { confirmButton: "btn" },
      });

      // éxito: ir a /contenido (como pediste en tu versión)
      goToContenido();
    } catch (e) {
      const msg =
        typeof e?.response?.data?.message === "string"
          ? e.response.data.message
          : e?.message || "Error al activar o renovar suscripción";

      // Detecta “saldo insuficiente” sin depender de mayúsculas/acentos/espacios
      const goRecharge = /saldo\s*insuficiente/i.test(msg);

      if (goRecharge) {
        const res = await Swal.fire({
          icon: "error",
          title: "Saldo insuficiente",
          text: "Recarga tu wallet para activar la suscripción.",
          showCancelButton: false, // ← solo un botón
          confirmButtonText: "Recargar saldo", // ← único botón
          customClass: { confirmButton: "btn" },
          allowOutsideClick: false,
          allowEscapeKey: false,
        });

        if (res.isConfirmed) {
          goToSaldo(); // → /saldo
        }
        return;
      }

      // Otros errores: solo "OK"
      await Swal.fire({
        icon: "error",
        title: "No se pudo activar",
        text: msg,
        showCancelButton: false,
        confirmButtonText: "OK",
        customClass: { confirmButton: "btn" },
      });
    }
  };

  return (
    <div className="flex max-w-5xl  w-full  flex-col gap-4 py-4">
      {/* Resumen + estado */}
      <div className="border rounded-xl p-4 shadow-md bg-white">
        <div className="bg-gray-50 rounded-md py-4 border shadow-sm mb-4 space-y-2">
          <div className="flex flex-wrap items-center justify-center gap-3">
            <span className={`btn text-xs py-1 ${statusColor}`}>
              {loadingGetStatus
                ? "Cargando..."
                : subscriptionStatus || "NO_SUBSCRIPTION"}
            </span>

            <span className="text-xs px-3 py-1 btn bg-green-600">
              <MdInfo /> Ciclo: 30 días
            </span>
          </div>

          <div className="text-xs text-gray-500 flex items-center justify-center gap-2 text-center">
            <MdAlarm /> Tiempo restante
          </div>
          <div
            className={`font-semibold text-center ${
              timeLeft ? "" : "text-gray-400"
            }`}
          >
            {timeLeft
              ? `${timeLeft.days}d ${timeLeft.hours}h ${timeLeft.minutes}m ${timeLeft.seconds}s`
              : "—"}
          </div>
          {timeLeft && (
            <div
              className={`flex w-max text-xs px-2 py-1 rounded mx-auto text-white ${daysBadge}`}
            >
              {timeLeft.days} día(s) restantes
            </div>
          )}

          {progressPct !== null &&
            currentSubscription?.startDate &&
            currentSubscription?.endDate && (
              <div className="py-2 px-4">
                <div className="flex items-center justify-between text-xs text-gray-500 mb-1">
                  <span>Progreso del ciclo</span>
                  <span>{progressPct.toFixed(0)}%</span>
                </div>
                <div className="w-full bg-gray-200 rounded-full h-2 overflow-hidden">
                  <div
                    className="h-2 bg-blue-950 rounded-full transition-all"
                    style={{ width: `${progressPct}%` }}
                  />
                </div>
              </div>
            )}
        </div>

        {/* Detalles del ciclo */}
        <div className="mt-4 grid grid-cols-1 sm:grid-cols-2 gap-3">
          <div className="bg-gray-50 rounded-md p-3 border shadow-sm">
            <div className="text-xs text-gray-500 flex items-center gap-2 justify-center">
              <MdEvent /> Inicio
            </div>
            <div className="font-semibold text-center">
              {currentSubscription?.startDate
                ? formatDT(currentSubscription.startDate)
                : "—"}
            </div>
          </div>

          <div className="bg-gray-50 rounded-md p-3 border shadow-sm">
            <div className="text-xs text-gray-500 flex items-center gap-2 justify-center">
              <MdEvent /> Fin
            </div>
            <div className="font-semibold text-center">
              {currentSubscription?.endDate
                ? formatDT(currentSubscription.endDate)
                : "—"}
            </div>
          </div>
        </div>
      </div>

      {/* ÚNICA TARJETA: BASIC (estilo tipo foto) */}
      <div className="w-full flex justify-center">
        <article
          className="relative w-full max-w-lg overflow-hidden rounded-tl-[5rem] border bg-white shadow-xl transition hover:shadow-2xl"
          aria-label="Tarjeta plan BASIC"
        >
          {/* Header futurista */}
          <div className="relative h-28 overflow-hidden">
            <div className="absolute inset-0 bg-[radial-gradient(120%_100%_at_0%_0%,#ffffff_0%,#eaf2ff_22%,#93c5fd_55%,#1e3a8a_100%)]" />
            <div className="absolute inset-0 opacity-35 bg-[conic-gradient(from_210deg_at_50%_50%,#ffffff_0%,#e0f2fe_20%,#93c5fd_40%,#1d4ed8_60%,#93c5fd_80%,#ffffff_100%)] animate-[slowspin_28s_linear_infinite]" />
            <div className="absolute left-0 right-0 -bottom-6 h-12 origin-top scale-y-[-1] bg-gradient-to-b from-white/80 via-white/20 to-transparent blur-md" />
            <div className="absolute -left-1/3 top-0 h-full w-1/2 rotate-12 bg-gradient-to-r from-white/0 via-white/60 to-white/0 animate-[shimmer_3.5s_linear_infinite]" />
            <div className="absolute inset-0 opacity-30 [background-image:radial-gradient(rgba(255,255,255,0.35)_1px,transparent_1px)] [background-size:16px_16px] [mask-image:linear-gradient(to_bottom,white,transparent)]" />
            <div className="relative z-10 flex h-full items-center justify-between px-6 text-white">
              <div className="flex items-center gap-2 bg-white shadow-md p-2 rounded-md ">
                <MdWorkspacePremium className="h-10 w-10 text-yellow-500" />
                <div>
                  <h3 className="text-xl text-left font-bold leading-none text-blue-950">
                    BASIC
                  </h3>
                  <p className="text-xs text-left text-blue-950">
                    Plan mensual
                  </p>
                </div>
              </div>
              <span className="rounded-full bg-white/90 px-3 py-1 text-xs font-semibold text-blue-700 ring-1 ring-white/70">
                Promo
              </span>
            </div>
            <style>{`
              @keyframes shimmer {
                0% { transform: translateX(-100%) rotate(12deg); }
                100% { transform: translateX(200%) rotate(12deg); }
              }
              @keyframes slowspin {
                0% { transform: rotate(0deg); }
                100% { transform: rotate(360deg); }
              }
            `}</style>
          </div>

          {/* Cuerpo */}
          <div className="p-4">
            {/* Bloque de precios */}
            <div className="mb-4 flex items-end gap-3">
              <div className="leading-none">
                <span className="block text-[11px] uppercase tracking-wider text-gray-500">
                  Ahora
                </span>
                <span className="text-4xl font-extrabold text-gray-900">
                  ${PROMO_PRICE.toFixed(2)}
                </span>
              </div>
              <div className="leading-none">
                <span className="block text-[11px] uppercase tracking-wider text-gray-400">
                  Antes
                </span>
                <span className="text-base text-gray-400 line-through">
                  ${REAL_PRICE.toFixed(2)}
                </span>
              </div>
              {savings > 0 && (
                <span className="btn  bg-green-100 px-2 py-1 text-xs font-semibold text-green-700 ring-1 ring-green-600/20">
                  Ahorras ${savings.toFixed(2)}
                </span>
              )}
            </div>

            {/* Descripción breve */}
            <p className="mb-3 text-slate-700">
              <span className="font-bold">BASIC</span> Publicaciones sin
              límites.
            </p>

            {/* Beneficios */}
            <ul className="mb-5 grid grid-cols-1 gap-2 text-sm text-slate-700">
              <li className="flex items-start gap-2">
                <MdCheckCircle className="mt-0.5 text-emerald-600 text-lg" />{" "}
                Posts pagados ilimitados
              </li>
              <li className="flex items-start gap-2">
                <MdCheckCircle className="mt-0.5 text-emerald-600 text-lg" />{" "}
                Dura 30 días
              </li>
              <li className="flex items-start gap-2">
                <MdCheckCircle className="mt-0.5 text-emerald-600 text-lg" />{" "}
                Post activos mientras la suscripción esté vigente
              </li>
              <li className="flex items-start gap-2">
                <MdCheckCircle className="mt-0.5 text-emerald-600 text-lg" />{" "}
                Edita, Comparte y Actualiza fecha en 1 toque
              </li>
              <li className="flex items-start gap-2">
                <MdCheckCircle className="mt-0.5 text-emerald-600 text-lg" />{" "}
                Nunca borramos tus posts
              </li>
              <li className="flex items-start gap-2">
                <MdCheckCircle className="mt-0.5 text-emerald-600 text-lg " />{" "}
                Activación o Renovación inmediata
              </li>
              <li className="flex items-start gap-2">
                <MdCheckCircle className="mt-0.5 text-emerald-600 text-lg" />
                Sin contratos: pagas cuando quieras.
              </li>
            </ul>

            {/* CTA */}
            <button
              onClick={handleActivate}
              disabled={loadingActivate}
              className="btn mx-auto"
              aria-label="Activar o renovar plan BASIC"
            >
              {loadingActivate ? <Spinner /> : "Activar / Renovar"}
            </button>

            {errorActivate && (
              <p className="mt-3 text-center text-sm text-red-600">
                {errorActivate}
              </p>
            )}
          </div>
        </article>
      </div>
    </div>
  );
};

export default SubscriptionPlans;
