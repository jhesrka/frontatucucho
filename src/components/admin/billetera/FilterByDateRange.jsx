import { useState } from "react";
import { useRechargeAdmin } from "../../../context";
import { FaSearch, FaTimes, FaChevronLeft, FaChevronRight } from "react-icons/fa";
import { RechargeCard } from "./RechargeCard";
import { CreatingPostAnimated } from "../../../utils";

const FilterByDateRange = () => {
  const [startDate, setStartDate] = useState("");
  const [endDate, setEndDate] = useState("");
  const {
    filterRechargeByDateRangePaginated,
    rechargeRequests,
    loadingFilterByDate,
    errorFilterByDate,
    clearRechargeRequests,
    currentRechargePage,
    totalRechargePages,
    totalRechargeRequests,
  } = useRechargeAdmin();

  const handleFilter = (page = 1) => {
    if (!startDate || !endDate) {
      alert("Selecciona ambas fechas");
      return;
    }
    filterRechargeByDateRangePaginated(startDate, endDate, page);
  };

  const handleClear = () => {
    setStartDate("");
    setEndDate("");
    clearRechargeRequests();
  };

  const handlePageChange = (newPage) => {
    if (newPage < 1 || newPage > totalRechargePages) return;
    handleFilter(newPage);
  };

  return (
    <div className="w-full mx-auto p-4 rounded-xl shadow-md">
      <h2 className="text-xl font-semibold mb-4 text-white">
        Filtrar recargas por rango de fechas
      </h2>

      {/* Filtros */}
      <div className="flex items-center max-w-xl mx-auto gap-4 mb-4 text-gray-700">
        <div className="flex gap-2">
          <input
            type="date"
            value={startDate}
            onChange={(e) => setStartDate(e.target.value)}
            className="input"
          />
          <input
            type="date"
            value={endDate}
            onChange={(e) => setEndDate(e.target.value)}
            className="input"
          />
        </div>
        <div className="flex gap-2">
          <button
            onClick={() => handleFilter(1)}
            disabled={loadingFilterByDate}
            className="btn"
          >
            {loadingFilterByDate ? "Filtrando..." : "Filtrar"}
          </button>
          <button onClick={handleClear} className="btn-cancelar">
            Cancelar
          </button>
        </div>
      </div>

      {/* Resumen de resultados */}
      {!loadingFilterByDate && rechargeRequests.length > 0 && (
        <div className="text-white mb-4">
          Mostrando {rechargeRequests.length} de {totalRechargeRequests} recargas
        </div>
      )}

      {/* Mensajes */}
      {loadingFilterByDate && (
        <CreatingPostAnimated
          message="Cargando resultados..."
          textColor="text-white"
        />
      )}
      {errorFilterByDate && (
        <p className="text-red-500 font-semibold">Error: {errorFilterByDate}</p>
      )}

      {/* Resultados */}
      <div className="grid grid-cols-1 md:grid-cols-3 mt-6 gap-4">
        {!loadingFilterByDate && rechargeRequests.length === 0 && (
          <p className="text-gray-300 text-center col-span-1 md:col-span-3">
            No se encontraron recargas en el rango de fechas.
          </p>
        )}

        {rechargeRequests.map((recharge) => (
          <RechargeCard key={recharge.id} recharge={recharge} />
        ))}
      </div>

      {/* Paginación */}
      {!loadingFilterByDate && rechargeRequests.length > 0 && (
        <div className="flex justify-center mt-6">
          <nav className="flex items-center gap-2">
            <button
              onClick={() => handlePageChange(currentRechargePage - 1)}
              disabled={currentRechargePage === 1}
              className="p-2 rounded-full bg-gray-700 text-white disabled:opacity-50 hover:bg-gray-600"
            >
              <FaChevronLeft />
            </button>

            {Array.from({ length: totalRechargePages }, (_, i) => i + 1).map((page) => (
              <button
                key={page}
                onClick={() => handlePageChange(page)}
                className={`w-10 h-10 rounded-full ${
                  page === currentRechargePage
                    ? "bg-blue-600 text-white"
                    : "bg-gray-200 text-gray-800 hover:bg-gray-300"
                }`}
              >
                {page}
              </button>
            ))}

            <button
              onClick={() => handlePageChange(currentRechargePage + 1)}
              disabled={currentRechargePage === totalRechargePages}
              className="p-2 rounded-full bg-gray-700 text-white disabled:opacity-50 hover:bg-gray-600"
            >
              <FaChevronRight />
            </button>
          </nav>
        </div>
      )}
    </div>
  );
};

export default FilterByDateRange;