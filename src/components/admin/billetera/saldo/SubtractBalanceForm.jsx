import { useState } from "react";
import Swal from "sweetalert2";
import useWalletStore from "../../../../context/Wallet";

export const SubtractBalanceForm = () => {
  const [userId, setUserId] = useState("");
  const [amount, setAmount] = useState("");

  const {
    subtractBalance,
    loadingSubtractBalance,
    errorSubtractBalance,
    clearErrorSubtractBalance,
  } = useWalletStore();

  const handleSubtract = async () => {
    clearErrorSubtractBalance();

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

    const value = parseFloat(amount);
    if (isNaN(value) || value <= 0) {
      await Swal.fire({
        icon: "warning",
        title: "Monto inválido",
        text: "Ingresa un número mayor a 0",
        customClass: { confirmButton: "btn" },
        buttonsStyling: false,
      });
      return;
    }

    const confirm = await Swal.fire({
      title: "¿Restar saldo?",
      text: `Se restarán $${value.toFixed(
        2
      )} a la wallet del usuario ${userId}.`,
      icon: "warning",
      showCancelButton: true,
      confirmButtonText: "Sí, restar",
      cancelButtonText: "Cancelar",
      customClass: {
        confirmButton: "btn ",
        cancelButton: "btn-cancelar",
      },
      buttonsStyling: false,
    });

    if (!confirm.isConfirmed) return;

    try {
      const result = await subtractBalance(userId.trim(), value);
      await Swal.fire({
        icon: "success",
        title: "Éxito",
        text: "Saldo actualizado correctamente",
        customClass: {
          confirmButton: "btn",
        },
        buttonsStyling: false,
      });
      setUserId("");
      setAmount("");
    } catch (err) {
      await Swal.fire({
        icon: "error",
        title: "Error",
        text: err.message || "Error desconocido",
        customClass: {
          confirmButton: "btn",
        },
        buttonsStyling: false,
      });
    }
  };

  return (
    <div className="space-y-3 max-w-sm text-gray-950">
    <h2 className="font-bold text-white text-2xl">Restar Saldo de un Usuario</h2>
      <input
        type="text"
        placeholder="User ID"
        value={userId}
        onChange={(e) => setUserId(e.target.value)}
        className="input"
      />
      <input
        type="number"
        placeholder="Monto a restar"
        value={amount}
        onChange={(e) => setAmount(e.target.value)}
        className="input"
        min={0.01}
        step="0.01"
      />
      <button
        onClick={handleSubtract}
        disabled={loadingSubtractBalance}
        className="btn-eliminar"
      >
        {loadingSubtractBalance ? "Procesando..." : "Restar saldo"}
      </button>
    </div>
  );
};
