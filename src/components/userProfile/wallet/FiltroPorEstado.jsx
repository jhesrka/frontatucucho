import { useEffect, useState } from "react";
import Swal from "sweetalert2";
import RecargaCard from "./RecargaCard";
import { CreatingPostAnimated } from "../../../utils";
import useWalletStore from "../../../context/Wallet";
import { StatusRecarga } from "../../../utils/statusRecarga";

export default function FiltroPorEstadoConPaginacion() {
  const [estado, setEstado] = useState("");
  const [mostrarDatos, setMostrarDatos] = useState(false);
  const itemsPerPage = 3; // Puedes hacerlo configurable si lo necesitas

  const {
    filterByStatus,
    loadingRecharge,
    errorRechargeRequests,
    clearErrorRechargeRequests,
    currentPageRecharge,
    totalPagesRecharge,
    totalRechargeRequests,
    rechargeRequests,
    resetRechargePage,
  } = useWalletStore();

  useEffect(() => {
    if (errorRechargeRequests) {
      Swal.fire({
        title: "Error",
        text: errorRechargeRequests,
        icon: "error",
        confirmButtonText: "Entendido",
        customClass: { confirmButton: "btn" },
        buttonsStyling: false,
      }).then(() => {
        clearErrorRechargeRequests?.();
      });
    }
  }, [errorRechargeRequests, clearErrorRechargeRequests]);

  const handleFiltrar = async (e) => {
    e.preventDefault();
    if (!estado) {
      Swal.fire({
        title: "Atención",
        text: "Debes seleccionar un estado para filtrar",
        icon: "warning",
        confirmButtonText: "Entendido",
      });
      return;
    }

    try {
      setMostrarDatos(true);
      await resetRechargePage();
      await filterByStatus(estado, null, 1, itemsPerPage);
    } catch (error) {
      setMostrarDatos(false);
      console.error("Error al filtrar:", error);
    }
  };

  const handleCancelarFiltro = async () => {
    setEstado("");
    setMostrarDatos(false);
    await resetRechargePage();
  };

  const handlePageChange = async (newPage) => {
    if (newPage < 1 || newPage > totalPagesRecharge) return;
    await filterByStatus(estado, null, newPage, itemsPerPage);
  };

  return (
    <div className="p-4 rounded-xl bg-gray-50">
      <h3 className="text-lg font-bold mb-4 text-center">Filtrar por estado</h3>

      <form
        onSubmit={handleFiltrar}
        className="flex flex-col gap-4 md:flex-row md:items-end md:justify-center mb-6 bg-white rounded-lg p-4"
      >
        <div className="flex flex-col w-full md:w-auto">
          <label className="text-sm font-medium mb-1">Estado</label>
          <select
            value={estado}
            onChange={(e) => setEstado(e.target.value)}
            className="border px-3 py-2 rounded text-gray-800 bg-gray-50 w-full"
            disabled={loadingRecharge}
          >
            <option value="">-- Seleccione --</option>
            {Object.values(StatusRecarga).map((status) => (
              <option key={status} value={status}>
                {status}
              </option>
            ))}
          </select>
        </div>

        <div className="flex gap-2 mt-2 md:mt-0 md:flex-row w-full md:w-auto justify-center">
          <button
            type="submit"
            className="btn w-full md:w-auto"
            disabled={loadingRecharge || !estado}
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
              Mostrando {rechargeRequests.length} de {totalRechargeRequests} recargas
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
                <p>No se encontraron recargas con este estado</p>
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