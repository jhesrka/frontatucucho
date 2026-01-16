// src/pages/user/auth/UserForgotPasswordForm.jsx
import { useForm } from "react-hook-form";
import { z } from "zod";
import { zodResolver } from "@hookform/resolvers/zod";
import { useUserPasswordRecovery } from "../../../context";
import { useEffect } from "react";
import { useNavigate, Link } from "react-router-dom";
import Swal from "sweetalert2";
import { AiOutlineMail } from "react-icons/ai";

const schema = z.object({
  email: z
    .string()
    .min(5, "El correo es obligatorio")
    .email("Formato de correo inválido"),
});

function UserForgotPasswordForm() {
  const navigate = useNavigate();

  const {
    forgotPassword,
    forgotStatus,
    forgotError,
    resetRecoveryState,
  } = useUserPasswordRecovery();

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
        title: "Correo enviado",
        text: "Si el correo existe, recibirás un enlace para restablecer tu contraseña.",
        icon: "success",
        timer: 4000,
        showConfirmButton: true,
        customClass: {
          confirmButton: "btn",
          buttonsStyling: false,
        },
      }).then(() => {
        reset();
        resetRecoveryState();
        navigate("/login");
      });
    }

    if (forgotStatus === "rejected") {
      Swal.fire({
        title: "Error",
        text: forgotError || "Ocurrió un error al enviar el correo.",
        icon: "error",
        confirmButtonText: "Intentar de nuevo",
        customClass: {
          confirmButton: "btn",
          buttonsStyling: false,
        },
      }).then(() => {
        resetRecoveryState();
      });
    }
  }, [forgotStatus]);

  return (
    <div className="min-h-screen w-full bg-gray-100 flex items-center justify-center p-4">
      <div className="flex flex-col justify-center items-center rounded-lg bg-white py-5 text-center w-full max-w-md">
        <Link to="/">
          <img className="w-32" src="/logo-atucucho.webp" alt="logo" />
        </Link>

        <form
          onSubmit={handleSubmit(onSubmit)}
          className="flex flex-col gap-3 w-full px-4 pt-5 text-left"
        >
          <h2 className="text-2xl font-bold text-center mb-2">
            Recuperar Contraseña
          </h2>

          <div className="relative">
            <input
              type="email"
              placeholder="Correo electrónico"
              className="input pl-10"
              {...register("email")}
            />
            <AiOutlineMail className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
            {errors.email && (
              <span className="error-validation">{errors.email.message}</span>
            )}
          </div>

          <button
            type="submit"
            className="btn"
            disabled={forgotStatus === "pending"}
          >
            {forgotStatus === "pending" ? "Enviando..." : "Enviar enlace"}
          </button>

          <button
            type="button"
            onClick={() => {
              resetRecoveryState();
              navigate("/login");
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

export default UserForgotPasswordForm;
