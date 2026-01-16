// src/pages/admin/auth/AdminForgotPassword.jsx
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { useAdminPasswordRecovery } from "../../../context";
import { useEffect } from "react";
import { useNavigate } from "react-router-dom";
import Swal from "sweetalert2";
import { AiOutlineMail } from "react-icons/ai";

const schema = z.object({
  email: z
    .string()
    .min(5, "El correo es obligatorio")
    .email("Formato de correo inválido"),
});

export default function AdminForgotPassword() {
  const navigate = useNavigate();

  const { forgotPassword, forgotStatus, forgotError, resetRecoveryState } =
    useAdminPasswordRecovery();

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm({
    resolver: zodResolver(schema),
  });

  const onSubmit = async ({ email }) => {
    await forgotPassword(email);
  };

  useEffect(() => {
    if (forgotStatus === "resolved") {
      Swal.fire({
        icon: "success",
        title: "Correo enviado",
        text: "Si el correo existe, se ha enviado el enlace correctamente.",
        confirmButtonText: "Ir al login",
        customClass: {
          confirmButton: "btn",
          buttonsStyling: false,
        },
      }).then(() => {
        reset();
        resetRecoveryState();
        navigate("/loginadmin");
      });
    }

    if (forgotStatus === "rejected") {
      Swal.fire({
        icon: "error",
        title: "Error",
        text: forgotError || "Ocurrió un error inesperado.",
        confirmButtonText: "Intentar de nuevo",
      }).then(() => {
        resetRecoveryState();
      });
    }
  }, [forgotStatus]);

  return (
    <div
      className="min-h-screen flex items-center justify-center bg-cover bg-center w-dvw"
      style={{ backgroundImage: "url('/fondo.avif')" }}
    >
      <div className="bg-white/10 backdrop-blur-md p-4 rounded-2xl shadow-xl w-[90%] max-w-md text-white">
        <form
          onSubmit={handleSubmit(onSubmit)}
          className="flex flex-col gap-4 text-white text-left"
        >
          <h2 className="text-2xl font-bold mb-2 text-center">
            Recuperar Contraseña
          </h2>

          <div className="relative">
            <input
              type="email"
              placeholder="Correo electrónico"
              className="w-full bg-transparent border-b-2 border-white/70 pl-8 py-2 focus:outline-none placeholder-gray-200"
              {...register("email")}
            />
            <AiOutlineMail className="absolute left-0 top-2.5 text-white" />
            {errors.email && (
              <span className="error-validation error-validation-bg">
                {errors.email.message}
              </span>
            )}
          </div>

          <button
            type="submit"
            className="btn"
            disabled={forgotStatus === "pending"}
          >
            {forgotStatus === "pending" ? "Enviando..." : "Enviar enlace"}
          </button>

          {/* Botón de cancelar */}
          <button
            type="button"
            onClick={() => {
              resetRecoveryState();
              navigate("/loginadmin");
            }}
            className="btn-cancelar"
          >
            Cancelar / Volver al login
          </button>
        </form>
      </div>
    </div>
  );
}
