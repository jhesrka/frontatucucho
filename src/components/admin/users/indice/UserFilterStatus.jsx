import { useEffect, useState } from "react";
import Swal from "sweetalert2";
import { useUserAdminStore } from "../../../../context";

const STATUS_OPTIONS = ["ACTIVE", "INACTIVE", "DELETED", "BANNED"];

function UserFilterStatus() {
  const {
    filterUsersByStatusLoading,
    filterUsersByStatusError,
    filterUsersByStatus,
    fetchUsers,
    clearFilterUsersByStatusError, // ✅ Lo traes del store
  } = useUserAdminStore();

  const [status, setStatus] = useState("");

  useEffect(() => {
    if (filterUsersByStatusError) {
      Swal.fire({
        title: "Error",
        text: filterUsersByStatusError,
        icon: "error",
        confirmButtonText: "Entendido",
        customClass: {
          confirmButton: "btn", // Tu clase personalizada para el botón
        },
        buttonsStyling: false,
      }).then(() => {
        clearFilterUsersByStatusError(); // ✅ Limpias el error después del alert
      });
    }
  }, [filterUsersByStatusError, clearFilterUsersByStatusError]);

  const handleFilter = async (e) => {
    e.preventDefault();
    if (!status) {
      Swal.fire({
        title: "Atención",
        text: "Ingresa un filtro.",
        icon: "warning",
        confirmButtonText: "Entendido",
        customClass: {
          confirmButton: "btn",
        },
        buttonsStyling: false,
      });
      return;
    }
    await filterUsersByStatus(status);
  };

  const handleClearFilter = async () => {
    setStatus("");
    await fetchUsers();
  };

  return (
    <div>
      <h2 className="text-xl font-semibold mb-4">
        Filtrar Usuarios por Estado
      </h2>

      <form onSubmit={handleFilter} className="mb-4 flex gap-4 items-center">
        <select
          className="border border-gray-300 rounded px-3 py-2 text-gray-800 bg-gray-200 focus:outline-none"
          value={status}
          onChange={(e) => setStatus(e.target.value)}
          disabled={filterUsersByStatusLoading}
        >
          <option value="">-- Seleccione estado --</option>
          {STATUS_OPTIONS.map((opt) => (
            <option key={opt} value={opt}>
              {opt}
            </option>
          ))}
        </select>

        <button
          type="submit"
          disabled={filterUsersByStatusLoading}
          className="btn"
        >
          {filterUsersByStatusLoading ? "Filtrando..." : "Filtrar"}
        </button>

        <button
          type="button"
          onClick={handleClearFilter}
          disabled={filterUsersByStatusLoading}
          className="btn-cancelar"
        >
          Cancelar
        </button>
      </form>
    </div>
  );
}

export default UserFilterStatus;
