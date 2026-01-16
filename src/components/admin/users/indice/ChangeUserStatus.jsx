import { useState, useEffect } from "react";
import Swal from "sweetalert2";
import { useUserAdminStore } from "../../../../context";

function ChangeUserStatus() {
  const {
    changeUserStatus,
    changeUserStatusLoading,
    changeUserStatusError,
    clearChangeUserStatusError,
  } = useUserAdminStore();

  const [userId, setUserId] = useState("");
  const [status, setStatus] = useState("ACTIVE");

  useEffect(() => {
    if (changeUserStatusError) {
      Swal.fire({
        title: "Error",
        text: changeUserStatusError,
        icon: "error",
        confirmButtonText: "Entendido",
        customClass: {
          confirmButton: "btn",
        },
        buttonsStyling: false,
      }).then(() => {
        clearFilterUsersByStatusError();
      });
    }
  }, [changeUserStatusError, clearChangeUserStatusError]);

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!userId.trim()) {
      Swal.fire(
        "Atención",
        "Por favor ingresa un ID de usuario válido.",
        "warning"
      );
      return;
    }

    try {
      const message = await changeUserStatus(userId.trim(), status);
      Swal.fire({
        title: "Success", 
        text: message,
        icon: "success", 
        confirmButtonText: "Entendido",
        customClass: {
          confirmButton: "btn",
        },
        buttonsStyling: false,
      });

      setUserId("");
      setStatus("ACTIVE");
    } catch (err) {
      Swal.fire("Error", err.message || "Error al cambiar estado", "error");
    }
  };

  return (
    <div>
      <h2 className="text-xl font-semibold mb-4">Cambiar Estado de Usuario</h2>

      <form
        onSubmit={handleSubmit}
        className="max-w-md space-y-4 bg-white p-6 rounded shadow"
      >
        <input
          type="text"
          placeholder="ID del usuario"
          value={userId}
          onChange={(e) => setUserId(e.target.value)}
          disabled={changeUserStatusLoading}
          className="w-full border border-gray-300 rounded px-3 py-2 text-gray-950 bg-gray-100"
          required
        />

        <select
          value={status}
          onChange={(e) => setStatus(e.target.value)}
          disabled={changeUserStatusLoading}
          className="w-full border border-gray-300 rounded px-3 py-2 text-gray-950 bg-gray-100"
          required
        >
          <option value="ACTIVE">ACTIVO</option>
          <option value="INACTIVE">INACTIVO</option>
          <option value="DELETED">ELIMINADO</option>
          <option value="BANNED">BANEADO</option>
        </select>

        <button
          type="submit"
          disabled={changeUserStatusLoading}
          className="btn mx-auto"
        >
          {changeUserStatusLoading ? "Cambiando estado..." : "Cambiar Estado"}
        </button>
      </form>
    </div>
  );
}

export default ChangeUserStatus;
