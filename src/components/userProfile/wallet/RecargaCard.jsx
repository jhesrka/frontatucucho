import { useState } from "react";
import {
  FaCheckCircle,
  FaTimesCircle,
  FaClock,
  FaCommentAlt,
} from "react-icons/fa";
import { BsBank, BsCalendarDate, BsReceipt } from "react-icons/bs";
import { MdAttachMoney } from "react-icons/md";

const RecargaCard = ({ recarga }) => {
  const [showModal, setShowModal] = useState(false);

const statusMap = {
  PENDIENTE: {
    icon: <FaClock className="text-yellow-500" />,
    text: "Pendiente",
    color: "text-yellow-500",
  },
  APROBADO: {
    icon: <FaCheckCircle className="text-green-600" />,
    text: "Aprobado",
    color: "text-green-600",
  },
  RECHAZADO: {
    icon: <FaTimesCircle className="text-red-600" />,
    text: "Rechazado",
    color: "text-red-600",
  },
};


  const status = statusMap[recarga.status];

  return (
    <div className="bg-white rounded-xl shadow-md p-4 w-full max-w-2xl mx-auto mb-2">
      {/* Encabezado */}
      <div className="flex justify-center items-center border-b pb-2 mb-3 gap-10">
        <div>
          <div className="flex  items-center justify-center">
            <p className="flex items-center justify-center font-semibold text-lg">
              Monto: <MdAttachMoney className="text-green-600 text-lg" />
              <span className="">{recarga.amount}</span>
            </p>
          </div>
          <p className="text-sm text-gray-400">
            Solicitado el {new Date(recarga.created_at).toLocaleDateString()}
          </p>
        </div>
        <div className="flex flex-col items-center justify-center ">
          <div className="flex items-center gap-2 justify-center">
            {status.icon}
            <p className={`text-lg font-semibold ${status.color}`}>
              {status.text}
            </p>
          </div>

          <p className="text-sm text-gray-400">
            {recarga.resolved_at
              ? `Resuelto el ${new Date(
                  recarga.resolved_at
                ).toLocaleDateString()}`
              : "Aún no ha sido resuelto"}
          </p>
        </div>
      </div>

      {/* Contenido */}
      <div className="flex flex-col md:flex-row gap-4">
        {/* Imagen pequeña */}
        <div
          className="w-full md:w-44 h-36 overflow-hidden rounded-lg cursor-pointer"
          onClick={() => setShowModal(true)}
        >
          <img
            src={recarga.receiptImage}
            alt="Comprobante"
            className="w-full h-full object-cover hover:scale-105 transition-transform duration-200"
          />
        </div>

        {/* Detalles */}
        <div className="flex flex-col justify-center items-start text-sm text-gray-700 flex-1 space-y-2">
          <div className="flex items-center gap-2">
            <BsBank className="text-blue-600 text-lg" />
            <span>
              <strong>Banco:</strong> {recarga.bank_name}
            </span>
          </div>
          <div className="flex items-center gap-2">
            <BsCalendarDate className="text-purple-600 text-lg" />
            <span>
              <strong>Fecha Depósito:</strong>{" "}
              {new Date(recarga.transaction_date).toLocaleDateString()}
            </span>
          </div>
          <div className="flex items-center gap-2">
            <BsReceipt className="text-orange-600 text-lg" />
            <span>
              <strong>Comprobante:</strong> #{recarga.receipt_number}
            </span>
          </div>
          <div className="flex items-center gap-2">
            <FaCommentAlt className="text-gray-600 text-sm" />
            <span>
              <strong>Comentarios:</strong> {recarga.admin_comment}
            </span>
          </div>
        </div>
      </div>

      <div className="flex justify-center items-center border-t pt-2 mt-3 ">
        <p className="text-sm font-semibold text-gray-800">
          Recarga: #{recarga.id}
        </p>
      </div>

      {/* Modal imagen completa */}
      {showModal && (
        <div className="fixed inset-0 z-50 bg-black bg-opacity-70 flex items-center justify-center">
          <div className="relative">
            <button
              onClick={() => setShowModal(false)}
              className="absolute -top-3 -right-3 bg-white text-black rounded-full px-2 py-1 text-sm shadow-md hover:bg-red-500 hover:text-white transition"
            >
              ✕
            </button>
            <img
              src={recarga.receiptImage}
              alt="Comprobante grande"
              className="max-w-[90vw] max-h-[90vh] rounded-md border"
            />
          </div>
        </div>
      )}
    </div>
  );
};

export default RecargaCard;
