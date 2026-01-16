// src/pages/user/auth/UserResetPasswordForm.jsx
import { useSearchParams, useNavigate, Link } from "react-router-dom";
import { useForm } from "react-hook-form";
import { z } from "zod";
import { zodResolver } from "@hookform/resolvers/zod";
import Swal from "sweetalert2";
import { useEffect, useState } from "react";
import { useUserPasswordRecovery } from "../../../context";
import { RiLockPasswordLine } from "react-icons/ri";
import { AiOutlineEye, AiOutlineEyeInvisible, AiOutlineRollback } from "react-icons/ai";

const schema = z.object({
  newPassword: z
    .string()
    .min(8, "Debe tener mínimo 8 caracteres")
    .regex(/[A-Z]/, "Debe contener al menos una mayúscula")
    .regex(/[a-z]/, "Debe contener al menos una minúscula")
    .regex(/[0-9]/, "Debe contener al menos un número")
    .regex(/[^A-Za-z0-9]/, "Debe contener un símbolo"),
});

function UserResetPasswordForm() {
  const [searchParams] = useSearchParams();
  const token = searchParams.get("token");
  const navigate = useNavigate();
  const [showPassword, setShowPassword] = useState(false);

  const {
    resetPassword,
    resetStatus,
    resetError,
  } = useUserPasswordRecovery();

  const {
    register,
    handleSubmit,
    formState: { errors },
    reset,
  } = useForm({
    resolver: zodResolver(schema),
  });

  const onSubmit = async ({ newPassword }) => {
    await resetPassword({ token, newPassword });
  };

  useEffect(() => {
    if (resetStatus === "resolved") {
      Swal.fire({
        icon: "success",
        title: "¡Contraseña actualizada!",
        text: "Ahora puedes iniciar sesión con tu nueva contraseña.",
        confirmButtonText: "Ir al login",
        customClass: {
          confirmButton: "btn",
          buttonsStyling: false,
        },
      }).then(() => {
        reset();
        navigate("/login");
      });
    }

    if (resetStatus === "rejected") {
      Swal.fire({
        icon: "error",
        title: "Error",
        text: resetError || "Token inválido o expirado",
      });
    }
  }, [resetStatus]);

  return (
    <div className="min-h-screen w-full bg-gray-100 flex items-center justify-center p-4">
      <div className="flex flex-col justify-center items-center rounded-lg bg-white py-5 text-center w-full max-w-md">
        <Link to="/">
          <img className="w-32 mb-2" src="/logo-atucucho.webp" alt="logo" />
        </Link>

        <form
          onSubmit={handleSubmit(onSubmit)}
          className="flex flex-col gap-4 w-full px-4 pt-3 text-left"
        >
          <h2 className="text-2xl font-bold text-center mb-2">
            Establecer nueva contraseña
          </h2>

          <div className="relative">
            <input
              type={showPassword ? "text" : "password"}
              placeholder="Nueva contraseña"
              className="input pr-10 pl-10"
              {...register("newPassword")}
            />
            <RiLockPasswordLine className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
            <button
              type="button"
              onClick={() => setShowPassword((prev) => !prev)}
              className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400"
            >
              {showPassword ? (
                <AiOutlineEyeInvisible size={20} />
              ) : (
                <AiOutlineEye size={20} />
              )}
            </button>
            {errors.newPassword && (
              <span className="error-validation">{errors.newPassword.message}</span>
            )}
          </div>

          <button
            type="submit"
            className="btn"
            disabled={resetStatus === "pending"}
          >
            {resetStatus === "pending"
              ? "Actualizando..."
              : "Cambiar contraseña"}
          </button>

          <button
            type="button"
            onClick={() => navigate("/login")}
            className="btn-cancelar flex items-center justify-center gap-1"
          >
            <AiOutlineRollback />
            Cancelar / Volver al login
          </button>
        </form>
      </div>
    </div>
  );
}

export default UserResetPasswordForm;
