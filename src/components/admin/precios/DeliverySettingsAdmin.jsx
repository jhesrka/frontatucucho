import React, { useEffect, useState } from "react";
import Swal from "sweetalert2";
import { useDeliverySettingsAdmin } from "../../../context";
import { apiadmin } from "../../../services";

const numberOrEmpty = (v) => (v === null || v === undefined ? "" : String(v));

const DeliverySettingsAdmin = () => {
  const [activeTab, setActiveTab] = useState("delivery"); // 'delivery' | 'stories'

  return (
    <div className="max-w-4xl mx-auto p-4">
      <div className="bg-white shadow rounded-lg p-6">
        <h1 className="text-3xl font-bold mb-2 text-gray-800">
          Configuración de Precios
        </h1>
        <p className="text-gray-600 mb-6">
          Gestiona los costos de envío y precios de historias pagadas.
        </p>

        {/* TABS */}
        <div className="flex border-b border-gray-200 mb-6">
          <button
            className={`px-4 py-2 font-semibold transition-colors focus:outline-none ${activeTab === "delivery"
                ? "border-b-2 border-purple-600 text-purple-600"
                : "text-gray-500 hover:text-gray-700"
              }`}
            onClick={() => setActiveTab("delivery")}
          >
            Delivery (Global)
          </button>
          <button
            className={`px-4 py-2 font-semibold transition-colors focus:outline-none ${activeTab === "stories"
                ? "border-b-2 border-purple-600 text-purple-600"
                : "text-gray-500 hover:text-gray-700"
              }`}
            onClick={() => setActiveTab("stories")}
          >
            Historias / Stories
          </button>
        </div>

        {/* CONTENIDO TABS */}
        {activeTab === "delivery" ? <DeliveryPanel /> : <StoriesPricingPanel />}
      </div>
    </div>
  );
};

// ==========================================
// PANEL: DELIVERY (Lógica original)
// ==========================================
const DeliveryPanel = () => {
  const {
    settings,
    loadingGet,
    loadingCreate,
    loadingUpdate,
    errorGet,
    errorCreate,
    errorUpdate,
    getActiveSettings,
    createSettings,
    updateSettings,
    clearErrors,
  } = useDeliverySettingsAdmin();

  // Form local (controlado)
  const [form, setForm] = useState({
    firstRangeKm: "",
    firstRangeFee: "",
    extraStepKm: "",
    extraStepFee: "",
  });

  useEffect(() => {
    (async () => {
      try {
        await getActiveSettings();
      } catch (_) { }
    })();
    return () => clearErrors();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    if (settings) {
      setForm({
        firstRangeKm: numberOrEmpty(settings.firstRangeKm),
        firstRangeFee: numberOrEmpty(settings.firstRangeFee),
        extraStepKm: numberOrEmpty(settings.extraStepKm),
        extraStepFee: numberOrEmpty(settings.extraStepFee),
      });
    }
  }, [settings]);

  const onChange = (e) => {
    const { name, value } = e.target;
    setForm((prev) => ({ ...prev, [name]: value }));
  };

  const parsePayload = () => {
    const p = {
      firstRangeKm: Number(form.firstRangeKm),
      firstRangeFee: Number(form.firstRangeFee),
      extraStepKm: Number(form.extraStepKm),
      extraStepFee: Number(form.extraStepFee),
    };
    if (
      ![p.firstRangeKm, p.firstRangeFee, p.extraStepKm, p.extraStepFee].every(
        (n) => Number.isFinite(n) && n >= 0
      )
    ) {
      throw new Error("Todos los campos deben ser números válidos (>= 0).");
    }
    return p;
  };

  const handleCreate = async () => {
    try {
      const payload = parsePayload();
      await createSettings(payload);
      Swal.fire({
        icon: "success",
        title: "Configuración creada",
        text: "La configuración global está activa.",
      });
    } catch (err) {
      Swal.fire({
        icon: "error",
        title: "Error",
        text: err?.message || errorCreate || "No se pudo crear.",
      });
    }
  };

  const handleUpdate = async () => {
    try {
      if (!settings?.id)
        throw new Error("No hay configuración para actualizar.");
      const payload = parsePayload();
      await updateSettings(settings.id, payload);
      Swal.fire({
        icon: "success",
        title: "Configuración actualizada",
        text: "Se guardaron los cambios.",
      });
    } catch (err) {
      Swal.fire({
        icon: "error",
        title: "Error",
        text: err?.message || errorUpdate || "No se pudo actualizar.",
      });
    }
  };

  const isBusy = loadingGet || loadingCreate || loadingUpdate;

  return (
    <div className="animate-fade-in">
      <h2 className="text-xl font-bold mb-4 text-gray-700">
        Tarifas de Envío
      </h2>
      <p className="text-sm text-gray-500 mb-6">
        Define el costo base y los recargos por distancia para todos los pedidos de la app.
      </p>

      {loadingGet && (
        <div className="text-blue-600 mb-3 text-sm animate-pulse">
          Cargando configuración...
        </div>
      )}
      {errorGet && <div className="text-red-500 mb-3 text-sm">{errorGet}</div>}
      {errorCreate && (
        <div className="text-red-500 mb-3 text-sm">{errorCreate}</div>
      )}
      {errorUpdate && (
        <div className="text-red-500 mb-3 text-sm">{errorUpdate}</div>
      )}

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-6">
        {/* TRAMO BASE */}
        <div className="bg-gray-50 p-4 rounded border border-gray-200">
          <h3 className="font-semibold text-gray-700 mb-2">Base</h3>
          <div className="space-y-3">
            <label className="block text-sm">
              <span className="text-gray-600">Distancia Incluida (km)</span>
              <input
                type="number"
                step="0.01"
                min="0"
                name="firstRangeKm"
                value={form.firstRangeKm}
                onChange={onChange}
                className="mt-1 block w-full border rounded px-3 py-2 focus:ring-2 focus:ring-purple-200 outline-none"
                placeholder="Ej: 3"
                disabled={isBusy}
              />
            </label>
            <label className="block text-sm">
              <span className="text-gray-600">Precio Base ($)</span>
              <input
                type="number"
                step="0.01"
                min="0"
                name="firstRangeFee"
                value={form.firstRangeFee}
                onChange={onChange}
                className="mt-1 block w-full border rounded px-3 py-2 focus:ring-2 focus:ring-purple-200 outline-none"
                placeholder="Ej: 1.25"
                disabled={isBusy}
              />
            </label>
          </div>
        </div>

        {/* TRAMOS ADICIONALES */}
        <div className="bg-gray-50 p-4 rounded border border-gray-200">
          <h3 className="font-semibold text-gray-700 mb-2">Adicionales</h3>
          <div className="space-y-3">
            <label className="block text-sm">
              <span className="text-gray-600">Cada (X) Km Extras</span>
              <input
                type="number"
                step="0.01"
                min="0"
                name="extraStepKm"
                value={form.extraStepKm}
                onChange={onChange}
                className="mt-1 block w-full border rounded px-3 py-2 focus:ring-2 focus:ring-purple-200 outline-none"
                placeholder="Ej: 2"
                disabled={isBusy}
              />
            </label>
            <label className="block text-sm">
              <span className="text-gray-600">Costo Adicional ($)</span>
              <input
                type="number"
                step="0.01"
                min="0"
                name="extraStepFee"
                value={form.extraStepFee}
                onChange={onChange}
                className="mt-1 block w-full border rounded px-3 py-2 focus:ring-2 focus:ring-purple-200 outline-none"
                placeholder="Ej: 0.25"
                disabled={isBusy}
              />
            </label>
          </div>
        </div>
      </div>

      <div className="flex gap-4">
        <button
          onClick={handleUpdate}
          className="btn bg-blue-950 text-white px-6 py-2 rounded hover:bg-blue-900 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
          disabled={isBusy || !settings?.id}
        >
          {loadingUpdate ? "Guardando..." : "Guardar Cambios"}
        </button>

        <button
          onClick={handleCreate}
          className="btn bg-green-600 text-white px-6 py-2 rounded hover:bg-green-700 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
          disabled={isBusy}
          title="Crear nueva configuración si no existe"
        >
          {loadingCreate ? "Creando..." : "Crear Nueva"}
        </button>
      </div>

      {settings && (
        <div className="mt-4 text-xs text-gray-400 text-right">
          Ult. act: {new Date(settings.updatedAt).toLocaleString()}
        </div>
      )}
    </div>
  );
};

// ==========================================
// PANEL: STORIES (Nuevo)
// ==========================================
const StoriesPricingPanel = () => {
  const [loading, setLoading] = useState(false);
  const [saving, setSaving] = useState(false);
  const [config, setConfig] = useState({ basePrice: "", extraDayPrice: "" });

  useEffect(() => {
    fetchPrices();
  }, []);

  const fetchPrices = async () => {
    setLoading(true);
    try {
      const { data } = await apiadmin.get("/api/price");
      if (data) {
        setConfig({
          basePrice: numberOrEmpty(data.basePrice),
          extraDayPrice: numberOrEmpty(data.extraDayPrice),
        });
      }
    } catch (error) {
      console.error(error);
      Swal.fire("Error", "No se pudo obtener precios de historias", "error");
    } finally {
      setLoading(false);
    }
  };

  const handleChange = (e) => {
    const { name, value } = e.target;
    setConfig((prev) => ({ ...prev, [name]: value }));
  };

  const handleSave = async () => {
    const base = Number(config.basePrice);
    const extra = Number(config.extraDayPrice);

    if (isNaN(base) || isNaN(extra) || base < 0 || extra < 0) {
      return Swal.fire("Error", "Ingresa valores numéricos válidos (>= 0)", "warning");
    }

    setSaving(true);
    try {
      const { data } = await apiadmin.patch("/api/price", {
        basePrice: base,
        extraDayPrice: extra,
      });
      setConfig({
        basePrice: numberOrEmpty(data.basePrice),
        extraDayPrice: numberOrEmpty(data.extraDayPrice),
      });
      Swal.fire("Guardado", "Precios de historias actualizados correctamente", "success");
    } catch (error) {
      console.error(error);
      Swal.fire("Error", "No se pudo guardar la configuración", "error");
    } finally {
      setSaving(false);
    }
  };

  if (loading) return <div className="p-4 text-blue-600 animate-pulse">Cargando precios...</div>;

  return (
    <div className="animate-fade-in">
      <h2 className="text-xl font-bold mb-4 text-gray-700">Precios de Historias</h2>
      <p className="text-sm text-gray-500 mb-6">
        Define cuánto pagan los usuarios por publicar historias destacadas en la App.
      </p>

      <div className="max-w-md space-y-6 mb-8">
        <div className="bg-purple-50 p-5 rounded-lg border border-purple-100">
          <label className="block mb-4">
            <span className="text-gray-700 font-semibold mb-1 block">Precio Primer Día ($)</span>
            <input
              type="number"
              step="0.01"
              min="0"
              name="basePrice"
              value={config.basePrice}
              onChange={handleChange}
              className="w-full border rounded px-3 py-2 outline-none focus:ring-2 focus:ring-purple-300"
              placeholder="Ej: 1.00"
            />
            <span className="text-xs text-gray-500 mt-1 block">
              Costo inicial por publicar una historia (incluye 24 horas).
            </span>
          </label>

          <label className="block">
            <span className="text-gray-700 font-semibold mb-1 block">Día Adicional ($)</span>
            <input
              type="number"
              step="0.01"
              min="0"
              name="extraDayPrice"
              value={config.extraDayPrice}
              onChange={handleChange}
              className="w-full border rounded px-3 py-2 outline-none focus:ring-2 focus:ring-purple-300"
              placeholder="Ej: 0.25"
            />
            <span className="text-xs text-gray-500 mt-1 block">
              Costo por cada día extra que se agregue a la duración.
            </span>
          </label>
        </div>

        <button
          onClick={handleSave}
          disabled={saving}
          className="w-full btn bg-purple-600 text-white font-bold py-3 rounded-lg hover:bg-purple-700 transition-colors shadow-lg disabled:opacity-50"
        >
          {saving ? "Guardando..." : "Guardar Precios de Historias"}
        </button>
      </div>

      <div className="bg-yellow-50 border-l-4 border-yellow-400 p-4">
        <div className="flex">
          <div className="ml-3">
            <p className="text-sm text-yellow-700">
              <span className="font-bold">Nota Importante:</span> Estos precios se aplicarán a todas las
              nuevas historias creadas a partir de este momento. Las historias ya publicadas mantendrán
              su precio original.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
};

export default DeliverySettingsAdmin;
