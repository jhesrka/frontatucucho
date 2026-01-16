import { useState } from "react";
import {
  FaCheckCircle,
  FaTimesCircle,
  FaClock,
  FaWhatsapp,
  FaUserCircle,
  FaFileAlt,
  FaSpinner,
} from "react-icons/fa";
import { BsBank2 } from "react-icons/bs";
import { MdAttachMoney, MdEmail } from "react-icons/md";
import { HiStatusOnline } from "react-icons/hi";
import Swal from "sweetalert2";
import { useRechargeAdmin } from "../../../context";
import { capitalize } from "../../../utils";

export const RecargaCardAdmin = ({ recarga }) => {
  const [showModal, setShowModal] = useState(false);
  const [showApproveModal, setShowApproveModal] = useState(false);
  
  const {
    updateRechargeRequestStatus,
    updateRechargeLoading,
    updateRechargeError,
    clearUpdateRechargeError
  } = useRechargeAdmin();

  const [editableFields, setEditableFields] = useState({
    amount: recarga.amount,
    bank_name: recarga.bank_name,
    receipt_number: recarga.receipt_number,
    transaction_date: recarga.transaction_date,
    adminComment: recarga.adminComment || "",
  });

  const statusMap = {
    APROBADO: {
      icon: <FaCheckCircle className="text-green-500" />,
      text: "APROBADO",
      color: "text-green-500",
      bgColor: "bg-green-50",
      borderColor: "border-green-200",
    },
    RECHAZADO: {
      icon: <FaTimesCircle className="text-red-500" />,
      text: "RECHAZADO",
      color: "text-red-500",
      bgColor: "bg-red-50",
      borderColor: "border-red-200",
    },
    PENDIENTE: {
      icon: <FaClock className="text-amber-500" />,
      text: "PENDIENTE",
      color: "text-amber-500",
      bgColor: "bg-amber-50",
      borderColor: "border-amber-200",
    },
  };

  const status = statusMap[recarga.status || "PENDIENTE"];

  const handleReject = async () => {
    const { value: adminComment } = await Swal.fire({
      title: "Rechazar Solicitud",
      input: "textarea",
      inputLabel: "Motivo del rechazo",
      inputPlaceholder: "Escribe aquí por qué rechazas la solicitud...",
      inputAttributes: {
        "aria-label": "Motivo del rechazo",
      },
      showCancelButton: true,
      confirmButtonText: "Rechazar",
      confirmButtonColor: "#ef4444",
      cancelButtonColor: "#6b7280",
      inputValidator: (value) => {
        if (!value) {
          return "Debes ingresar un motivo";
        }
      },
    });

    if (adminComment) {
      try {
        clearUpdateRechargeError();
        
        await updateRechargeRequestStatus(recarga.id, {
          status: "RECHAZADO",
          adminComment: adminComment,
        });

        Swal.fire(
          "¡Rechazada!",
          `La solicitud #${recarga.id} fue rechazada.`,
          "success"
        );
        
        const numero = recarga.user.whatsapp.replace(/^0/, "593");
        const mensaje = `❌ *Recarga Rechazada*

Hola ${recarga.user.name} ${
          recarga.user.surname || ""
        }, lamentamos informarte que tu solicitud de recarga fue rechazada.

🧾 *Nº Comprobante:* ${recarga.receipt_number}
💵 *Monto:* $${recarga.amount}
📅 *Fecha:* ${recarga.transaction_date}

*Motivo del rechazo:* ${adminComment}

Si crees que esto fue un error, por favor contáctanos.`;

        const whatsappURL = `https://wa.me/${numero}?text=${encodeURIComponent(
          mensaje
        )}`;
        window.open(whatsappURL, "_blank");
      } catch (error) {
        Swal.fire("Error", error.message, "error");
      }
    }
  };

  const handleApprove = () => {
    setShowApproveModal(true);
  };

  const handleCancelApprove = () => {
    setShowApproveModal(false);
    clearUpdateRechargeError();
  };

  const handleApproveSubmit = async (e) => {
    e.preventDefault();
    try {
      clearUpdateRechargeError();
      
      await updateRechargeRequestStatus(recarga.id, {
        ...editableFields,
        status: "APROBADO",
      });

      setShowApproveModal(false);

      Swal.fire({
        icon: "success",
        title: "📄 Recarga Aprobada",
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
            ****RECARGA APROBADA****<br/>
            👤 Usuario: ${recarga.user.name} ${recarga.user.surname || ""}<br/>
            💵 Monto: $${editableFields.amount}<br/>
            🏦 Banco: ${editableFields.bank_name}<br/>
            📅 Fecha: ${editableFields.transaction_date}<br/>
            🧾 Nº Comprobante: ${editableFields.receipt_number}<br/>
            ──────────────────────────────<br/>
          </div>
          <p style="margin-top:10px;">¿Deseas notificar al cliente por WhatsApp?</p>
        `,
        showCancelButton: true,
        confirmButtonText: "✅ Enviar por WhatsApp",
        cancelButtonText: "❌ No enviar",
        customClass: {
          confirmButton: "btn",
          cancelButton: "btn-cancelar",
        },
      }).then((result) => {
        if (result.isConfirmed) {
          const numero = recarga.user.whatsapp.replace(/^0/, "593");
          const mensaje = `✅ *Recarga Aprobada*

Hola ${recarga.user.name} ${
            recarga.user.surname || ""
          }, tu solicitud de recarga ha sido aprobada. 🎉

💵 *Monto:* $${editableFields.amount}
🏦 *Banco:* ${editableFields.bank_name}
📅 *Fecha:* ${editableFields.transaction_date}
🧾 *Nº Comprobante:* ${editableFields.receipt_number}

¡Gracias por confiar en nosotros!`;

          const whatsappURL = `https://wa.me/${numero}?text=${encodeURIComponent(
            mensaje
          )}`;
          window.open(whatsappURL, "_blank");
        }
      });
    } catch (err) {
      Swal.fire("Error", err.message, "error");
    }
  };

  return (
    <>
      {updateRechargeError && (
        <div className="mb-4 p-3 bg-red-100 border border-red-400 text-red-700 rounded">
          {updateRechargeError}
        </div>
      )}

      <div className={`bg-white max-w-lg rounded-xl shadow-sm border ${status.borderColor} overflow-hidden`}>
        {/* Header - Status y Monto */}
        <div className={`${status.bgColor} px-5 py-3 border-b ${status.borderColor} flex justify-between items-center`}>
          <div className="flex items-center space-x-3">
            <span className={`text-2xl ${status.color}`}>{status.icon}</span>
            <div>
              <h3 className="font-semibold text-gray-800">{status.text}</h3>
              <p className="text-xs text-gray-500">
                {recarga.resolved_at
                  ? `Resuelto el ${new Date(recarga.resolved_at).toLocaleDateString()}`
                  : "Pendiente de revisión"}
              </p>
            </div>
          </div>
          <div className="text-right">
            <p className="text-2xl font-bold text-gray-800 flex items-center justify-end">
              <MdAttachMoney className={status.color} />
              <span>{recarga.amount}</span>
            </p>
            <p className="text-xs text-gray-500">
              Solicitado el {new Date(recarga.created_at).toLocaleDateString()}
            </p>
          </div>
        </div>

        {/* Contenido Principal */}
        <div className="grid grid-cols-1 gap-0 divide-y divide-gray-100">
          {/* Columna 1: Datos Bancarios */}
          <div className="py-2 px-4">
            <div className="flex items-center space-x-2 mb-1">
              <BsBank2 className="text-blue-500 text-xl" />
              <h4 className="font-medium text-gray-600">Información Bancaria</h4>
            </div>
            <div className="grid grid-cols-2 gap-10">
              <div className="flex flex-col items-start justify-center space-y-3 text-sm">
                <div className="flex justify-around">
                  <span className="text-blue-950 font-bold">Banco:</span>
                  <span className="font-medium text-gray-500 ml-2">{recarga.bank_name}</span>
                </div>
                <div className="flex justify-around">
                  <span className="text-blue-950 font-bold">N° Comprobante:</span>
                  <span className="font-medium text-gray-500 ml-2">{recarga.receipt_number || "-"}</span>
                </div>
                <div className="flex justify-around">
                  <span className="text-blue-950 font-bold">Fecha Transacción:</span>
                  <span className="font-medium text-gray-500 ml-2">
                    {new Date(recarga.transaction_date).toLocaleDateString()}
                  </span>
                </div>
                <div className="flex items-center space-x-3">
                  <p className="text-blue-950 font-bold">ID Solicitud:</p>
                  <p className="font-medium text-gray-500 ml-2">{recarga.id}</p>
                </div>
              </div>

              {/* Comprobante */}
              <div className="">
                <div className="flex items-center space-x-2 mb-3">
                  <FaFileAlt className="text-indigo-500" />
                  <h4 className="font-medium text-gray-600">Comprobante</h4>
                </div>
                <div
                  className="relative group cursor-pointer border border-gray-200 rounded-lg overflow-hidden"
                  onClick={() => setShowModal(true)}
                >
                  <img
                    src={recarga.receiptImage}
                    alt="Comprobante"
                    className="w-full h-40 object-cover group-hover:opacity-90 transition-opacity"
                  />
                  <div className="absolute inset-0 bg-black bg-opacity-0 group-hover:bg-opacity-10 transition-all flex items-center justify-center">
                    <div className="bg-white bg-opacity-90 rounded-full p-2 shadow-md transform group-hover:scale-110 transition-transform">
                      <FaFileAlt className="text-indigo-500 text-lg" />
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* Columna 2: Datos del Usuario */}
          <div className="py-2 px-4">
            <div className="flex items-center space-x-2 mb-2">
              <FaUserCircle className="text-purple-500 text-xl" />
              <h4 className="font-medium text-gray-600">Información del Usuario</h4>
            </div>

            <div className="grid grid-cols-2 text-gray-600">
              <div className="flex items-center space-x-3 mb-5">
                <img
                  src={recarga.user?.photoperfil}
                  alt="Perfil"
                  className="w-12 h-12 rounded-full object-cover border-2 border-white shadow"
                />
                <div>
                  <h4 className="font-medium">
                    {capitalize(recarga.user?.name)} {capitalize(recarga.user?.surname)}
                  </h4>
                  <div className="flex items-center space-x-1">
                    <HiStatusOnline
                      className={`text-xs ${
                        recarga.user?.status === "ACTIVE" ? "text-green-500" : "text-gray-400"
                      }`}
                    />
                    <span className="text-xs text-gray-600 capitalize">
                      {recarga.user?.status.toLowerCase()}
                    </span>
                  </div>
                </div>
              </div>

              <div className="space-y-4 font-bold text-blue-950">
                {/* Correo */}
                <div className="flex items-center space-x-3">
                  <MdEmail className="text-blue-800 flex-shrink-0" />
                  <div>
                    <p className="text-xs text-gray-500">Correo electrónico</p>
                    <a
                      href={`mailto:${recarga.user?.email}`}
                      className="text-sm font-medium text-blue-800 hover:underline"
                    >
                      {recarga.user?.email}
                    </a>
                  </div>
                </div>

                {/* WhatsApp */}
                <div className="flex items-center space-x-3">
                  <FaWhatsapp className="text-green-600 flex-shrink-0" />
                  <div>
                    <p className="text-xs text-gray-500">WhatsApp</p>
                    <a
                      href={`https://wa.me/${recarga.user?.whatsapp?.replace(/[^0-9]/g, "")?.replace(/^0/, "593")}`}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="text-sm font-medium text-green-600 hover:underline"
                    >
                      {recarga.user?.whatsapp}
                    </a>
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* Columna 3: Comentarios y Acciones */}
          <div className="flex mx-auto p-4 gap-4">
            <button 
              onClick={handleApprove} 
              className="btn"
              disabled={updateRechargeLoading}
            >
              {updateRechargeLoading ? (
                <FaSpinner className="animate-spin" />
              ) : (
                <FaCheckCircle />
              )}
              <span>{updateRechargeLoading ? "Procesando..." : "Aprobar"}</span>
            </button>

            <button 
              onClick={handleReject} 
              className="btn-eliminar"
              disabled={updateRechargeLoading}
            >
              {updateRechargeLoading ? (
                <FaSpinner className="animate-spin" />
              ) : (
                <FaTimesCircle />
              )}
              <span>{updateRechargeLoading ? "Procesando..." : "Rechazar"}</span>
            </button>
          </div>
        </div>

        {/* Modal para imagen ampliada */}
        {showModal && (
          <div className="fixed inset-0 z-50 bg-black bg-opacity-80 flex items-center justify-center p-4 text-gray-600">
            <div className="bg-white rounded-lg max-w-4xl w-full max-h-[90vh] flex flex-col">
              <div className="flex justify-between items-center border-b p-4">
                <h3 className="font-semibold text-lg flex items-center space-x-2">
                  <FaFileAlt className="text-indigo-500" />
                  <span>Comprobante de Pago</span>
                </h3>
                <button
                  onClick={() => setShowModal(false)}
                  className="text-gray-500 hover:text-gray-700 transition-colors"
                >
                  ✕
                </button>
              </div>
              <div className="p-4 overflow-auto flex-grow flex items-center justify-center">
                <img
                  src={recarga.receiptImage}
                  alt="Comprobante grande"
                  className="max-w-full max-h-[70vh] object-contain"
                />
              </div>
              <div className="border-t p-3 bg-gray-50 text-sm">
                <div className="grid grid-cols-3 gap-4">
                  <div>
                    <p className="text-gray-500">Solicitud ID</p>
                    <p className="font-medium">#{recarga.id}</p>
                  </div>
                  <div>
                    <p className="text-gray-500">Monto</p>
                    <p className="font-medium">${recarga.amount}</p>
                  </div>
                  <div>
                    <p className="text-gray-500">Fecha</p>
                    <p className="font-medium">
                      {new Date(recarga.transaction_date).toLocaleDateString()}
                    </p>
                  </div>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* Modal para aprobar */}
        {showApproveModal && (
          <div className="fixed inset-0 z-50 bg-black bg-opacity-80 flex items-center justify-center p-4">
            <div className="bg-white rounded-lg max-w-2xl w-full max-h-[90vh] overflow-y-auto p-6 text-gray-950">
              <form onSubmit={handleApproveSubmit} className="space-y-4 font-semibold">
                <div>
                  <label className="text-sm text-blue-950">Valor a recargar</label>
                  <input
                    type="number"
                    className="input font-normal"
                    value={editableFields.amount}
                    onChange={(e) =>
                      setEditableFields({
                        ...editableFields,
                        amount: e.target.value,
                      })
                    }
                    required
                  />
                </div>
                <div>
                  <label className="text-sm text-blue-950">Banco</label>
                  <input
                    type="text"
                    className="input font-normal"
                    value={editableFields.bank_name}
                    onChange={(e) =>
                      setEditableFields({
                        ...editableFields,
                        bank_name: e.target.value,
                      })
                    }
                    required
                  />
                </div>
                <div>
                  <label className="text-sm text-blue-950">N° Comprobante</label>
                  <input
                    type="text"
                    className="input font-normal"
                    value={editableFields.receipt_number}
                    onChange={(e) =>
                      setEditableFields({
                        ...editableFields,
                        receipt_number: e.target.value,
                      })
                    }
                    required
                  />
                </div>
                <div>
                  <label className="text-sm text-blue-950">Fecha Transacción</label>
                  <input
                    type="date"
                    className="input font-normal"
                    value={editableFields.transaction_date.slice(0, 10)}
                    onChange={(e) =>
                      setEditableFields({
                        ...editableFields,
                        transaction_date: e.target.value,
                      })
                    }
                    required
                  />
                </div>
                <div>
                  <label className="text-sm text-blue-950">Comentario</label>
                  <textarea
                    className="input font-normal"
                    value={editableFields.adminComment}
                    onChange={(e) =>
                      setEditableFields({
                        ...editableFields,
                        adminComment: e.target.value,
                      })
                    }
                  />
                </div>

                {updateRechargeError && (
                  <div className="p-3 bg-red-100 border border-red-400 text-red-700 rounded">
                    {updateRechargeError}
                  </div>
                )}

                <div className="flex justify-end space-x-2 pt-4">
                  <button 
                    type="submit" 
                    className="btn"
                    disabled={updateRechargeLoading}
                  >
                    {updateRechargeLoading ? (
                      <FaSpinner className="animate-spin" />
                    ) : (
                      <FaCheckCircle />
                    )}
                    <span>
                      {updateRechargeLoading ? "Procesando..." : "Confirmar Aprobación"}
                    </span>
                  </button>
                  <button
                    type="button"
                    onClick={handleCancelApprove}
                    className="btn-cancelar"
                    disabled={updateRechargeLoading}
                  >
                    Cancelar
                  </button>
                </div>
              </form>
            </div>
          </div>
        )}
      </div>
    </>
  );
};