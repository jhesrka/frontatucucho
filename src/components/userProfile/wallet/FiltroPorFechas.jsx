import { useState, useEffect } from "react";
import Swal from "sweetalert2";
import RecargaCard from "./RecargaCard";
import { useAuth } from "../../../context";
import useWalletStore from "../../../context/Wallet";
import { CreatingPostAnimated } from "../../../utils";

export default function FiltroPorFechas() {
  const { user } = useAuth();
  const {
    filterByDateRange,
    rechargeRequests,
    loadingRecharge,
    errorRechargeRequests,
    clearErrorRechargeRequests,
    currentPageRecharge,
    totalPagesRecharge,
    totalRechargeRequests,
    resetRechargePage,
  } = useWalletStore();

  const [startDate, setStartDate] = useState("");
  const [endDate, setEndDate] = useState("");
  const [mostrarDatos, setMostrarDatos] = useState(false);
  const itemsPerPage = 9; // Puedes hacerlo configurable si lo necesitas

  useEffect(() => {
    if (errorRechargeRequests) {
      Swal.fire({
        title: "Error",
        text: errorRechargeRequests,
        icon: "error",
        confirmButtonText: "OK",
      }).then(() => {
        clearErrorRechargeRequests();
      });
    }
  }, [errorRechargeRequests, clearErrorRechargeRequests]);

  const handleFiltrar = async (e) => {
    e.preventDefault();
    console.log("User ID:", user?.id); // Debug
    console.log("Fechas:", startDate, endDate); // Debug

    if (!user?.id) {
      console.error("No hay usuario logueado");
      return;
    }

    if (!startDate || !endDate) {
      Swal.fire({
        title: "Atención",
        text: "Debes seleccionar ambas fechas",
        icon: "warning",
        confirmButtonText: "Entendido",
      });
      return;
    }

    try {
      setMostrarDatos(true);
      await resetRechargePage();
      await filterByDateRange(user.id, startDate, endDate, 1, itemsPerPage);
    } catch (error) {
      setMostrarDatos(false);
      console.error("Error al filtrar:", error);
    }
  };

  const handleCancelarFiltro = async () => {
    setStartDate("");
    setEndDate("");
    setMostrarDatos(false);
    await resetRechargePage();
  };

  const handlePageChange = async (newPage) => {
    if (newPage < 1 || newPage > totalPagesRecharge) return;
    await filterByDateRange(user.id, startDate, endDate, newPage, itemsPerPage);
  };

  return (
    <div className="p-4 rounded-xl bg-gray-50">
      <h3 className="text-lg font-bold mb-4 text-center">Filtrar por fechas</h3>

      <form
        onSubmit={handleFiltrar}
        className="flex flex-col gap-4 md:flex-row md:items-end md:justify-center mb-6 bg-white rounded-lg p-4"
      >
        <div className="flex flex-col w-full md:w-auto">
          <label className="text-sm font-medium mb-1">Fecha inicial</label>
          <input
            type="date"
            value={startDate}
            onChange={(e) => setStartDate(e.target.value)}
            className="border px-3 py-2 rounded text-gray-800 bg-gray-50 w-full"
            max={endDate || undefined}
          />
        </div>

        <div className="flex flex-col w-full md:w-auto">
          <label className="text-sm font-medium mb-1">Fecha final</label>
          <input
            type="date"
            value={endDate}
            onChange={(e) => setEndDate(e.target.value)}
            className="border px-3 py-2 rounded text-gray-800 bg-gray-50 w-full"
            min={startDate || undefined}
          />
        </div>

        <div className="flex gap-2 mt-2 md:mt-0 md:flex-row w-full md:w-auto justify-center">
          <button
            type="submit"
            className="btn w-full md:w-auto"
            disabled={loadingRecharge || !startDate || !endDate}
          >
            {loadingRecharge ? "Filtrando..." : "Filtrar"}
          </button>

          <button
            type="button"
            className="btn-cancelar w-full md:w-auto"
            onClick={handleCancelarFiltro}
            disabled={loadingRecharge || !mostrarDatos}
          >
            Cancelar
          </button>
        </div>
      </form>

      {mostrarDatos && (
        <>
          {totalRechargeRequests > 0 && (
            <p className="text-sm text-gray-600 mb-2 text-center">
              Mostrando {rechargeRequests.length} de {totalRechargeRequests}{" "}
              recargas
            </p>
          )}

          <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-6">
            {loadingRecharge ? (
              <div className="flex justify-center items-center min-h-[200px] col-span-full">
                <CreatingPostAnimated
                  message="Cargando recargas..."
                  textColor="text-blue-950"
                />
              </div>
            ) : rechargeRequests.length > 0 ? (
              rechargeRequests.map((req) => (
                <RecargaCard key={req.id} recarga={req} />
              ))
            ) : (
              <div className="text-center py-8 col-span-full">
                <p>No se encontraron recargas en este rango de fechas</p>
              </div>
            )}
          </div>

          {totalPagesRecharge > 1 && (
            <div className="flex gap-2 flex-wrap justify-center">
              <button
                className={`px-3 py-1 rounded ${
                  currentPageRecharge === 1
                    ? "bg-gray-300 cursor-not-allowed"
                    : "bg-gray-200 hover:bg-gray-300"
                }`}
                onClick={() => handlePageChange(currentPageRecharge - 1)}
                disabled={currentPageRecharge === 1 || loadingRecharge}
              >
                &lt;
              </button>

              {Array.from({ length: totalPagesRecharge }, (_, i) => (
                <button
                  key={i}
                  className={`px-3 py-1 rounded ${
                    currentPageRecharge === i + 1
                      ? "bg-blue-600 text-white"
                      : "bg-gray-200 hover:bg-gray-300"
                  }`}
                  onClick={() => handlePageChange(i + 1)}
                  disabled={loadingRecharge || currentPageRecharge === i + 1}
                >
                  {i + 1}
                </button>
              ))}

              <button
                className={`px-3 py-1 rounded ${
                  currentPageRecharge === totalPagesRecharge
                    ? "bg-gray-300 cursor-not-allowed"
                    : "bg-gray-200 hover:bg-gray-300"
                }`}
                onClick={() => handlePageChange(currentPageRecharge + 1)}
                disabled={
                  currentPageRecharge === totalPagesRecharge || loadingRecharge
                }
              >
                &gt;
              </button>
            </div>
          )}
        </>
      )}
    </div>
  );
}
