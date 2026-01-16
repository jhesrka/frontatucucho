import { useSearchParams, useNavigate } from "react-router-dom";
import { useForm } from "react-hook-form";
import { z } from "zod";
import { zodResolver } from "@hookform/resolvers/zod";
import Swal from "sweetalert2";
import { useMotorizadoPasswordRecovery } from "../../../context";
import { useEffect, useState } from "react";
import { RiLockPasswordLine } from "react-icons/ri";
import {
  AiOutlineRollback,
  AiOutlineEye,
  AiOutlineEyeInvisible,
} from "react-icons/ai";

const schema = z.object({
  newPassword: z
    .string()
    .min(8, "Debe tener mínimo 8 caracteres")
    .regex(/[A-Z]/, "Debe contener al menos una mayúscula")
    .regex(/[a-z]/, "Debe contener al menos una minúscula")
    .regex(/[0-9]/, "Debe contener al menos un número")
    .regex(/[^A-Za-z0-9]/, "Debe contener un símbolo"),
});

export default function MotorizadoResetPassword() {
  const [searchParams] = useSearchParams();
  const token = searchParams.get("token");
  const navigate = useNavigate();
  const [showPassword, setShowPassword] = useState(false);

  const { resetPassword, resetStatus, resetError } =
    useMotorizadoPasswordRecovery();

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
        navigate("/loginmotorizado");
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
    <div
      className="min-h-screen flex items-center justify-center bg-cover bg-center w-dvw"
      style={{ backgroundImage: "url('/fondo.avif')" }}
    >
      <div className="bg-white/10 backdrop-blur-md p-5 rounded-2xl shadow-xl w-[90%] max-w-md text-white">
        <form
          onSubmit={handleSubmit(onSubmit)}
          className="flex flex-col gap-4 text-white text-left"
        >
          <h2 className="text-2xl font-bold text-center">
            Establecer nueva contraseña
          </h2>

          <div className="relative">
            <input
              type={showPassword ? "text" : "password"}
              placeholder="Nueva contraseña"
              className="w-full bg-transparent border-b-2 border-white/70 pl-8 pr-10 py-2 focus:outline-none placeholder-gray-200"
              {...register("newPassword")}
            />
            <RiLockPasswordLine className="absolute left-0 top-2.5 text-white" />
            <button
              type="button"
              onClick={() => setShowPassword((prev) => !prev)}
              className="absolute right-0 top-2.5 pr-2 text-white focus:outline-none"
            >
              {showPassword ? (
                <AiOutlineEyeInvisible size={20} />
              ) : (
                <AiOutlineEye size={20} />
              )}
            </button>
            {errors.newPassword && (
              <span className="error-validation error-validation-bg">
                {errors.newPassword.message}
              </span>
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
            onClick={() => navigate("/loginmotorizado")}
            className="btn-cancelar"
          >
            <AiOutlineRollback />
            Cancelar / Volver al login
          </button>
        </form>
      </div>
    </div>
  );
}
