import { useState, useEffect } from "react";
import Swal from "sweetalert2";
import { useRechargeAdmin } from "../../../context";
import { CreatingPostAnimated } from "../../../utils";

const ExportCSV = () => {
  const [startDate, setStartDate] = useState("");
  const [endDate, setEndDate] = useState("");

  const {
    exportRechargesToCSV,
    loadingExportCSV,
    errorExportCSV,
  } = useRechargeAdmin();

  const handleExport = async () => {
    // Validación simple para que ambas fechas estén presentes
    if (!startDate || !endDate) {
      Swal.fire({
        title: "Fechas requeridas",
        text: "Debes seleccionar una fecha de inicio y una fecha de fin.",
        icon: "warning",
        confirmButtonText: "Entendido",
        customClass: { confirmButton: "btn" },
        buttonsStyling: false,
      });
      return;
    }

    // Podrías agregar validación para que endDate >= startDate si quieres

    try {
      await exportRechargesToCSV(startDate, endDate);
      Swal.fire({
        title: "Exportación completa",
        text: "El archivo CSV se ha descargado correctamente.",
        icon: "success",
        confirmButtonText: "OK",
        customClass: { confirmButton: "btn" },
        buttonsStyling: false,
      });
    } catch (error) {
      // El error se maneja en el store, aquí solo logueamos para debug
      console.error("Error al exportar:", error);
    }
  };

  // Detecta cuando hay error y muestra alerta con sweetalert2
  useEffect(() => {
    if (errorExportCSV) {
      Swal.fire({
        title: "Error al exportar",
        text: errorExportCSV,
        icon: "error",
        confirmButtonText: "Entendido",
        customClass: { confirmButton: "btn" },
        buttonsStyling: false,
      });
    }
  }, [errorExportCSV]);

  return (
    <div className="bg-white p-4 rounded-lg shadow-md w-full max-w-xl mx-auto mt-4">
      <h3 className="text-lg font-bold text-center mb-4">
        Exportar recargas a CSV
      </h3>

      <div className="flex flex-col md:flex-row gap-4 justify-center items-center mb-4">
        <div className="flex flex-col">
          <label className="text-sm font-medium mb-1">Fecha inicio</label>
          <input
            type="date"
            value={startDate}
            onChange={(e) => setStartDate(e.target.value)}
            className="border px-3 py-2 rounded text-gray-800 bg-gray-50"
            disabled={loadingExportCSV}
          />
        </div>

        <div className="flex flex-col">
          <label className="text-sm font-medium mb-1">Fecha fin</label>
          <input
            type="date"
            value={endDate}
            onChange={(e) => setEndDate(e.target.value)}
            className="border px-3 py-2 rounded text-gray-800 bg-gray-50"
            disabled={loadingExportCSV}
          />
        </div>
      </div>

      <div className="flex justify-center">
        <button
          onClick={handleExport}
          className="btn"
          disabled={loadingExportCSV}
          aria-busy={loadingExportCSV} // mejora accesibilidad
        >
          {loadingExportCSV ? "Exportando..." : "Exportar CSV"}
        </button>
      </div>

      {loadingExportCSV && (
        <div className="flex justify-center mt-4">
          <CreatingPostAnimated
            message="Generando y descargando CSV..."
            textColor="text-blue-900"
          />
        </div>
      )}
    </div>
  );
};

export default ExportCSV;
