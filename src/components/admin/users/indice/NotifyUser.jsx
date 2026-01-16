import { useState } from "react";
import Swal from "sweetalert2";
import { useUserAdminStore } from "../../../../context";

function NotifyUser() {
  const { notifyUser, notifyUserLoading } = useUserAdminStore();

  const [userId, setUserId] = useState("");
  const [subject, setSubject] = useState("");
  const [message, setMessage] = useState("");

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!userId || !subject || !message) {
      Swal.fire("Error", "Todos los campos son obligatorios", "error");
      return;
    }

    try {
      await notifyUser(userId, { subject, message });

      Swal.fire({
        title: "Éxito",
        text: "El usuario fue notificado exitosamente",
        icon: "success",
        confirmButtonText: "Entendido",
        customClass: {
          confirmButton: "btn",
        },
        buttonsStyling: false,
      });

      setUserId("");
      setSubject("");
      setMessage("");
    } catch (err) {
      Swal.fire({
        title: "Error",
        text: err.message || "No se pudo enviar la notificación",
        icon: "error",
        confirmButtonText: "Cerrar",
        customClass: {
          confirmButton: "btn",
        },
        buttonsStyling: false,
      });
    }
  };

  return (
    <>
      <h2 className="text-xl font-semibold mb-4">
        Enviar Notificación a Usuario
      </h2>
      <div className="max-w-md p-6 bg-white rounded shadow">
        <form
          onSubmit={handleSubmit}
          className="flex flex-col gap-4 text-gray-950"
        >
          <input
            type="text"
            placeholder="ID del usuario"
            value={userId}
            onChange={(e) => setUserId(e.target.value)}
            className="input"
            disabled={notifyUserLoading}
          />
          <input
            type="text"
            placeholder="Asunto o título"
            value={subject}
            onChange={(e) => setSubject(e.target.value)}
            className="input"
            disabled={notifyUserLoading}
          />
          <textarea
            placeholder="Mensaje de la notificación"
            value={message}
            onChange={(e) => setMessage(e.target.value)}
            className="input resize-y"
            rows={4}
            disabled={notifyUserLoading}
          />
          <button
            type="submit"
            disabled={notifyUserLoading}
            className="btn"
          >
            {notifyUserLoading ? "Enviando..." : "Enviar Notificación"}
          </button>
        </form>
      </div>
    </>
  );
}

export default NotifyUser;
