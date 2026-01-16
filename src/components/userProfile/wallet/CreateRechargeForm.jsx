import useWalletStore from "../../../context/Wallet";
import { useState } from "react";
import Swal from "sweetalert2";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { UserMiniCard } from "../UserInfo";
import { rechargeSchema } from "../../../validations/authSchemas";
import { useAuth } from "../../../context";
import Spinner from "../../../utils/Spinner";

const CreateRechargeForm = () => {
  const { user } = useAuth();

  // Extraemos del store:
  const {
    registerRecharge,
    loadingRegisterRecharge: loading,
    errorRegisterRecharge: error,
  } = useWalletStore();

  const [previewImage, setPreviewImage] = useState(null);
  const [receiptImage, setReceiptImage] = useState(null);

  const {
    handleSubmit,
    register,
    formState: { errors },
    reset,
  } = useForm({
    resolver: zodResolver(rechargeSchema),
  });

  const onSubmit = async (data) => {
    if (!receiptImage) {
      Swal.fire({
        icon: "error",
        title: "Falta el comprobante",
        text: "Por favor, sube una imagen del comprobante bancario.",
        customClass: {
          confirmButton: "btn bg-red-500",
        },
      });
      return;
    }

    const formData = new FormData();
    formData.append("amount", Number(data.amount));
    formData.append("bank_name", data.bank_name);
    formData.append("transaction_date", data.transaction_date);
    formData.append("receipt_number", data.receipt_number);
    formData.append("receipt_image", receiptImage);
    formData.append("userId", user.id);

    try {
      await registerRecharge(formData);

      Swal.fire({
        icon: "success",
        title: "📄 Recibo de Recarga Generado",
        html: `
    <div style="
      text-align: left; 
      font-family: monospace; 
      background: #f5f5f5; 
      padding: 15px; 
      border-radius: 8px; 
      line-height: 1.6;
      border: 1px dashed #ccc;
    ">
       <strong>RECIBO DE RECARGA</strong><br/>
      
      👤 Usuario: ${user.email}<br/>
      💵 Monto: $${data.amount}<br/>
      🏦 Banco: ${data.bank_name}<br/>
      📅 Fecha: ${data.transaction_date}<br/>
      🧾 Nº Comprobante: ${data.receipt_number}<br/>
      
      </div>
    <p style="margin-top:10px;">¿Deseas enviar este recibo por WhatsApp?</p>
  `,
        showCancelButton: true,
        confirmButtonText: "✅ Enviar por WhatsApp",
        cancelButtonText: "❌ No enviar",
        buttonsStyling: false,
        customClass: {
          popup: "swal2-border-radius",
          confirmButton: "btn mx-2",
          cancelButton: "btn-cancelar",
        },
      }).then((result) => {
        if (result.isConfirmed) {
          const whatsappMessage = `📥 *SOLICITUD DE RECARGA*

👤 *Usuario:* ${user.email}
💵 *Monto:* $${data.amount}
🏦 *Banco:* ${data.bank_name}
📅 *Fecha:* ${data.transaction_date}
🧾 *Nº Comprobante:* ${data.receipt_number}

✅ Por favor, confirmar la recarga cuando sea posible.`;

          const whatsappURL = `https://wa.me/593997985449?text=${encodeURIComponent(
            whatsappMessage
          )}`;
          window.open(whatsappURL, "_blank");
        }
      });

      setPreviewImage(null);
      setReceiptImage(null);
      reset();
    } catch (error) {
      Swal.fire({
        icon: "error",
        title: "Error al publicar",
        text:
          error?.message || "Ocurrió un error inesperado. Intenta de nuevo.",
      });
    }
  };

  return (
    <div className="p-3 ">
      <div className="bg-white rounded-lg shadow-lg p-4 w-full max-w-xl mx-auto text-center">
        <UserMiniCard actionText="Recargar Saldo" />
        <form onSubmit={handleSubmit(onSubmit)} className="space-y-4 ">
          <div>
            <input
              type="number"
              step="0.01"
              min="0.01"
              placeholder="Monto a recargar"
              className="input"
              {...register("amount")}
            />
            {errors.amount && (
              <span className="error-validation">{errors.amount.message}</span>
            )}
          </div>
          <div>
            <input
              type="text"
              placeholder="Nombre del banco"
              className="input"
              {...register("bank_name")}
            />
            {errors.bank_name && (
              <span className="error-validation">
                {errors.bank_name.message}
              </span>
            )}
          </div>
          <div className="text-left">
            <label className="mt-4 font-semibold">Fecha de depósito</label>
            <input
              type="date"
              className="input mt-2"
              {...register("transaction_date")}
            />
            {errors.transaction_date && (
              <span className="error-validation">
                {errors.transaction_date.message}
              </span>
            )}
          </div>
          <div>
            <input
              type="text"
              placeholder="Número de comprobante"
              className="input"
              {...register("receipt_number")}
            />
            {errors.receipt_number && (
              <span className="error-validation">
                {errors.receipt_number.message}
              </span>
            )}
          </div>
          <div className="flex flex-col items-center gap-2 mb-1">
            <label
              className="cursor-pointer border-2 border-dashed border-gray-300 rounded-sm w-42 flex justify-center items-center overflow-hidden p-1"
              htmlFor="receipt_image"
            >
              {previewImage ? (
                <img
                  src={previewImage}
                  alt="Preview"
                  className="w-full h-full object-cover rounded-sm"
                />
              ) : (
                <span className="text-gray-500">+ Comprobante Bancario</span>
              )}
            </label>
            <input
              id="receipt_image"
              type="file"
              accept="image/*"
              className="hidden"
              onChange={(e) => {
                const file = e.target.files?.[0];
                if (file) {
                  const reader = new FileReader();
                  reader.onload = () => {
                    setPreviewImage(reader.result);
                  };
                  reader.readAsDataURL(file);
                  setReceiptImage(file);
                }
              }}
            />
          </div>

          <button type="submit" className="btn mx-auto" disabled={loading}>
            {loading ? (
              <span className="flex items-center justify-center gap-2">
                <Spinner />
                Enviando...
              </span>
            ) : (
              "Enviar"
            )}
          </button>
          {error && <p className="text-red-500 mt-2">{error}</p>}
        </form>
      </div>
    </div>
  );
};

export default CreateRechargeForm;
