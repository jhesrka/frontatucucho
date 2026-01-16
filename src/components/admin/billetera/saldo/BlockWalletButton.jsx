import { useState } from "react";
import Swal from "sweetalert2";
import useWalletStore from "../../../../context/Wallet";

export const BlockWalletButton = () => {
  const [userId, setUserId] = useState("");

  const {
    blockWallet,
    loadingBlockWallet,
    errorBlockWallet,
    clearErrorBlockWallet,
  } = useWalletStore();

  const handleBlock = async () => {
    clearErrorBlockWallet();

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
      title: "¿Bloquear Wallet?",
      text: `¿Deseas bloquear la wallet del usuario con ID ${userId}?`,
      icon: "warning",
      showCancelButton: true,
      confirmButtonText: "Sí, bloquear",
      cancelButtonText: "Cancelar",
      customClass: {
        confirmButton: "btn bg-yellow-500 hover:bg-yellow-600",
        cancelButton: "btn-cancelar",
      },
      buttonsStyling: false,
    });

    if (!confirm.isConfirmed) return;

    try {
      await blockWallet(userId.trim());

      await Swal.fire({
        icon: "success",
        title: "Bloqueada",
        text: "La wallet fue bloqueada exitosamente.",
        customClass: { confirmButton: "btn" },
        buttonsStyling: false,
      });

      setUserId(""); // limpiar input tras éxito
    } catch (err) {
      await Swal.fire({
        icon: "error",
        title: "Error",
        text: errorBlockWallet || err.message || "Error al bloquear",
        customClass: { confirmButton: "btn" },
        buttonsStyling: false,
      });
    }
  };

  return (
    <div className="space-y-3 max-w-sm text-gray-950">
      <h2 className="font-bold text-white text-2xl">Bloquear Wallet de un Usuario</h2>

      <input
        type="text"
        placeholder="User ID"
        value={userId}
        onChange={(e) => setUserId(e.target.value)}
        className="input"
      />

      <button
        onClick={handleBlock}
        disabled={loadingBlockWallet}
        className="btn bg-yellow-500 hover:bg-yellow-600 text-white"
      >
        {loadingBlockWallet ? "Bloqueando..." : "Bloquear Wallet"}
      </button>
    </div>
  );
};
