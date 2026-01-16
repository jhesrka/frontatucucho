import { useState } from "react";
import {
  FaCheckCircle,
  FaClock,
  FaFileAlt,
  FaTimesCircle,
  FaUserCircle,
  FaWhatsapp,
} from "react-icons/fa";
import { MdAttachMoney, MdEmail } from "react-icons/md";
import { BsBank2 } from "react-icons/bs";
import { HiStatusOnline } from "react-icons/hi";
import { capitalize } from "../../../utils"; // Asegúrate de ajustar la ruta

export const RechargeCard = ({ recharge, onViewReceipt }) => {
  const [showModal, setShowModal] = useState(false);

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

  const status = statusMap[recharge.status || "PENDIENTE"];

  const handleViewReceipt = () => {
    if (onViewReceipt) {
      onViewReceipt(recharge.id, recharge.receiptImage);
    } else {
      setShowModal(true);
    }
  };

  return (
    <>
      <div
        className={`bg-white max-w-lg mb-6 rounded-xl shadow-sm border ${status.borderColor} overflow-hidden`}
      >
        {/* Header - Status y Monto */}
        <div
          className={`${status.bgColor} px-5 py-3 border-b ${status.borderColor} flex justify-between items-center`}
        >
          <div className="flex items-center space-x-3">
            <span className={`text-2xl ${status.color}`}>{status.icon}</span>
            <div>
              <h3 className="font-semibold text-gray-800">{status.text}</h3>
              <p className="text-xs text-gray-500">
                {recharge.resolved_at
                  ? `Resuelto el ${new Date(
                      recharge.resolved_at
                    ).toLocaleDateString()}`
                  : "Pendiente de revisión"}
              </p>
            </div>
          </div>
          <div className="text-right">
            <p className="text-2xl font-bold text-gray-800 flex items-center justify-end">
              <MdAttachMoney className={status.color} />
              <span>{recharge.amount}</span>
            </p>
            <p className="text-xs text-gray-500">
              Solicitado el {new Date(recharge.created_at).toLocaleDateString()}
            </p>
          </div>
        </div>

        {/* Contenido Principal */}
        <div className="grid grid-cols-1 gap-0 divide-y divide-gray-100">
          {/* Datos Bancarios */}
          <div className="py-2 px-4">
            <div className="flex items-center space-x-2 mb-1">
              <BsBank2 className="text-blue-500 text-xl" />
              <h4 className="font-medium text-gray-600">Información Bancaria</h4>
            </div>
            <div className="grid grid-cols-2 gap-10">
              <div className="flex flex-col items-start justify-center space-y-3 text-sm">
                <div className="flex justify-around">
                  <span className="text-blue-950 font-bold">Banco:</span>
                  <span className="font-medium text-gray-500 ml-2">
                    {recharge.bank_name}
                  </span>
                </div>
                <div className="flex justify-around">
                  <span className="text-blue-950 font-bold">
                    N° Comprobante:
                  </span>
                  <span className="font-medium text-gray-500 ml-2">
                    {recharge.receipt_number || "-"}
                  </span>
                </div>
                <div className="flex justify-around">
                  <span className="text-blue-950 font-bold">
                    Fecha Transacción:
                  </span>
                  <span className="font-medium text-gray-500 ml-2">
                    {new Date(recharge.transaction_date).toLocaleDateString()}
                  </span>
                </div>
                <div className="flex items-center space-x-3">
                  <p className="text-blue-950 font-bold">ID Solicitud:</p>
                  <p className="font-medium text-gray-500 ml-2">{recharge.id}</p>
                </div>
              </div>

              {/* Comprobante */}
              <div>
                <div className="flex items-center space-x-2 mb-3">
                  <FaFileAlt className="text-indigo-500" />
                  <h4 className="font-medium text-gray-600">Comprobante</h4>
                </div>
                <div
                  className="relative group cursor-pointer border border-gray-200 rounded-lg overflow-hidden"
                  onClick={handleViewReceipt}
                >
                  <img
                    src={recharge.receiptImage}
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

          {/* Datos del Usuario */}
          <div className="py-2 px-4">
            <div className="flex items-center space-x-2 mb-2">
              <FaUserCircle className="text-purple-500 text-xl" />
              <h4 className="font-medium text-gray-600">
                Información del Usuario
              </h4>
            </div>

            <div className="grid grid-cols-2 text-gray-600">
              <div className="flex items-center space-x-3 mb-5">
                <img
                  src={recharge.user?.photoperfil}
                  alt="Perfil"
                  className="w-12 h-12 rounded-full object-cover border-2 border-white shadow"
                />
                <div>
                  <h4 className="font-medium">
                    {capitalize(recharge.user?.name)}{" "}
                    {capitalize(recharge.user?.surname)}
                  </h4>
                  <div className="flex items-center space-x-1">
                    <HiStatusOnline
                      className={`text-xs ${
                        recharge.user?.status === "ACTIVE"
                          ? "text-green-500"
                          : "text-gray-400"
                      }`}
                    />
                    <span className="text-xs text-gray-600 capitalize">
                      {recharge.user?.status.toLowerCase()}
                    </span>
                  </div>
                </div>
              </div>

              <div className="space-y-4 font-bold text-blue-950">
                <div className="flex items-center space-x-3">
                  <MdEmail className="text-blue-800 flex-shrink-0" />
                  <div>
                    <p className="text-xs text-gray-500">Correo electrónico</p>
                    <a
                      href={`mailto:${recharge.user?.email}`}
                      className="text-sm font-medium text-blue-800 hover:underline"
                    >
                      {recharge.user?.email}
                    </a>
                  </div>
                </div>

                <div className="flex items-center space-x-3">
                  <FaWhatsapp className="text-green-600 flex-shrink-0" />
                  <div>
                    <p className="text-xs text-gray-500">WhatsApp</p>
                    <a
                      href={`https://wa.me/${recharge.user?.whatsapp
                        ?.replace(/[^0-9]/g, "")
                        ?.replace(/^0/, "593")}`}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="text-sm font-medium text-green-600 hover:underline"
                    >
                      {recharge.user?.whatsapp}
                    </a>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Modal (solo se muestra si no se proporcionó onViewReceipt) */}
      {showModal && !onViewReceipt && (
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
                src={recharge.receiptImage}
                alt="Comprobante grande"
                className="max-w-full max-h-[70vh] object-contain"
              />
            </div>
            
            <div className="border-t p-3 bg-gray-50 text-sm">
              <div className="grid grid-cols-3 gap-4">
                <div>
                  <p className="text-red-500">Solicitud ID</p>
                  <p className="font-medium">#{recharge.id}</p>
                </div>
                <div>
                  <p className="text-gray-500">Monto</p>
                  <p className="font-medium">${recharge.amount}</p>
                </div>
                <div>
                  <p className="text-gray-500">Fecha</p>
                  <p className="font-medium">
                    {new Date(recharge.transaction_date).toLocaleDateString()}
                  </p>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}
    </>
  );
};