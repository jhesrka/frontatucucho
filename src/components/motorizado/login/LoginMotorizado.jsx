import { useEffect, useState } from "react";
import { useForm } from "react-hook-form";
import { Link, useNavigate } from "react-router";
import Swal from "sweetalert2";
import { zodResolver } from "@hookform/resolvers/zod";
import { loginMotorizadoSchema } from "../../../validations/authSchemas";
import { FaIdCard, FaLock } from "react-icons/fa";
import { FiEye, FiEyeOff } from "react-icons/fi";
import { useAuthMotorizadoLogin } from "../../../context";

 const LoginMotorizado = () => {
  const [showPassword, setShowPassword] = useState(false);
  const navigate = useNavigate();
  const {
    loginMotorizado,
    loginMotorizadoStatus,
    loginMotorizadoError,
  } = useAuthMotorizadoLogin();

  const {
    handleSubmit,
    register,
    formState: { errors },
    reset,
  } = useForm({
    resolver: zodResolver(loginMotorizadoSchema),
  });

  useEffect(() => {
    if (loginMotorizadoStatus === "resolved") {
      Swal.fire({
        title: "¡Bienvenido!",
        text: "Has iniciado sesión correctamente",
        icon: "success",
        confirmButtonText: "Continuar",
        customClass: {
          confirmButton: "btn",
          buttonsStyling: false,
        },
      }).then((result) => {
        if (result.isConfirmed) {
          reset();
          setTimeout(() => {
            navigate("/motorizado");
          }, 300);
        }
      });
    }

    if (loginMotorizadoStatus === "rejected") {
      Swal.fire({
        title: "Error de inicio de sesión",
        text: loginMotorizadoError || "Credenciales incorrectas",
        icon: "error",
        confirmButtonText: "Intentar de nuevo",
        customClass: {
          confirmButton: "btn",
          buttonsStyling: false,
        },
      });
    }
  }, [loginMotorizadoStatus]);

  const onSubmit = async (data) => {
    await loginMotorizado(data);
  };

  return (
    <form
      onSubmit={handleSubmit(onSubmit)}
      className="flex flex-col gap-3 w-full px-4 py-12 space-y-4"
    >
      <div className="relative">
        <input
          className="w-full bg-transparent border-b-2 border-white/70 pl-8 pr-8 py-2 focus:outline-none placeholder-gray-200 focus:bg-[#ffffff1e]"
          type="text"
          placeholder="Cédula"
          {...register("cedula")}
        />
        <FaIdCard className="absolute left-0 top-2.5 text-white" />
      </div>
      {errors.cedula && (
        <div className="error-validation error-validation-bg">
          {errors.cedula.message}
        </div>
      )}

      <div className="relative">
        <input
          type={showPassword ? "text" : "password"}
          placeholder="Contraseña"
          className="w-full bg-transparent border-b-2 border-white/70 pl-8 pr-8 py-2 focus:outline-none placeholder-gray-200 focus:bg-[#ffffff1e]"
          {...register("password")}
        />
        <FaLock className="absolute left-0 top-2.5 text-white" />
        <button
          type="button"
          onClick={() => setShowPassword((prev) => !prev)}
          className="absolute right-2 top-1/2 transform -translate-y-1/2 text-white"
        >
          {showPassword ? <FiEyeOff /> : <FiEye />}
        </button>
      </div>

      {errors.password && (
        <div className="error-validation error-validation-bg">
          {errors.password.message}
        </div>
      )}

      <div className="flex justify-between items-center text-sm">
        <label className="flex items-center space-x-2">
          <input type="checkbox" />
          <span>Recordarme</span>
        </label>
        <Link to="/motorizado/recuperar" className="underline hover:text-gray-200">
          ¿Olvidaste tu contraseña?
        </Link>
      </div>

      <button
        type="submit"
        className="btn"
        disabled={loginMotorizadoStatus === "pending"}
      >
        {loginMotorizadoStatus === "pending"
          ? "Iniciando sesión..."
          : "Iniciar Sesión"}
      </button>
    </form>
  );
};
export default LoginMotorizado