import { useState } from "react";
import Swal from "sweetalert2";
import { useUserAdminStore } from "../../../../context";

function NotifyAllUsers() {
  const { notifyAllUsers, notifyAllUsersLoading } = useUserAdminStore();

  const [subject, setSubject] = useState("");
  const [message, setMessage] = useState("");

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!subject.trim() || subject.trim().length < 3 || !message.trim() || message.trim().length < 5) {
      Swal.fire("Error", "Asunto y mensaje son obligatorios y deben tener longitud mínima", "error");
      return;
    }

    try {
      await notifyAllUsers({ subject: subject.trim(), message: message.trim() });

      Swal.fire({
        title: "Éxito",
        text: "Notificación enviada a todos los usuarios activos",
        icon: "success",
        confirmButtonText: "Entendido",
        customClass: { confirmButton: "btn" },
        buttonsStyling: false,
      });

      setSubject("");
      setMessage("");
    } catch (err) {
      Swal.fire({
        title: "Error",
        text: err.message || "No se pudo enviar la notificación",
        icon: "error",
        confirmButtonText: "Cerrar",
        customClass: { confirmButton: "btn" },
        buttonsStyling: false,
      });
    }
  };

  return (
    <div>
      <h2 className="text-xl font-semibold mb-4">Enviar Notificación a Todos los Usuarios</h2>
      <form onSubmit={handleSubmit} className="text-gray-950 max-w-md p-6 bg-white rounded shadow flex flex-col gap-4">
        <input
          type="text"
          placeholder="Asunto"
          value={subject}
          onChange={(e) => setSubject(e.target.value)}
          disabled={notifyAllUsersLoading}
          className="input"
          required
        />
        <textarea
          placeholder="Mensaje"
          value={message}
          onChange={(e) => setMessage(e.target.value)}
          disabled={notifyAllUsersLoading}
          className="input resize-y"
          rows={5}
          required
        />
        <button
          type="submit"
          disabled={notifyAllUsersLoading}
          className="btn"
        >
          {notifyAllUsersLoading ? "Enviando..." : "Enviar Notificación a Todos"}
        </button>
      </form>
    </div>
  );
}

export default NotifyAllUsers;
