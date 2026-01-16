import { useState } from "react";
import Swal from "sweetalert2";
import useWalletStore from "../../../../context/Wallet";

export const ActivateWalletButton = () => {
  const [userId, setUserId] = useState("");

  const {
    activateWallet,
    loadingActivateWallet,
    errorActivateWallet,
    clearErrorActivateWallet,
  } = useWalletStore();

  const handleActivate = async () => {
    clearErrorActivateWallet();

    if (!userId.trim()) {
      await Swal.fire({
        icon: "warning",
        title: "Usuario inválido",
        text: "Ingresa un User ID válido",
        customClass: { confirmButton: "btn" },
        buttonsStyling: false,
      });
      return;
    }

    const confirm = await Swal.fire({
      title: "¿Activar Wallet?",
      text: `¿Deseas activar la wallet del usuario con ID ${userId}?`,
      icon: "question",
      showCancelButton: true,
      confirmButtonText: "Sí, activar",
      cancelButtonText: "Cancelar",
      customClass: {
        confirmButton: "btn",
        cancelButton: "btn-cancelar",
      },
      buttonsStyling: false,
    });

    if (!confirm.isConfirmed) return;

    try {
      await activateWallet(userId.trim());
      await Swal.fire({
        icon: "success",
        title: "Activada",
        text: "La wallet fue activada correctamente.",
        customClass: {
          confirmButton: "btn",
        },
        buttonsStyling: false,
      });
      setUserId("");
    } catch (err) {
      await Swal.fire({
        icon: "error",
        title: "Error",
        text: err.message || errorActivateWallet || "Error desconocido",
        customClass: {
          confirmButton: "btn",
        },
        buttonsStyling: false,
      });
    }
  };

  return (
    <div className="space-y-3 max-w-sm text-gray-950">
      <h2 className="font-bold text-white text-2xl">Activar Wallet de un Usuario</h2>

      <input
        type="text"
        placeholder="User ID"
        value={userId}
        onChange={(e) => setUserId(e.target.value)}
        className="input"
      />

      <button
        onClick={handleActivate}
        disabled={loadingActivateWallet}
        className="btn bg-green-600 hover:bg-green-700"
      >
        {loadingActivateWallet ? "Activando..." : "Activar Wallet"}
      </button>
    </div>
  );
};
