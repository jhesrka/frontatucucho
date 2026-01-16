import { useEffect, useState } from "react";
import { useForm } from "react-hook-form";
import { Link, useNavigate } from "react-router";
import { zodResolver } from "@hookform/resolvers/zod";
import Swal from "sweetalert2";
import { loginAdminSchema } from "../../../validations/authSchemas";
import { useAuthAdmin } from "../../../context";
import { FaUser, FaLock } from "react-icons/fa";
import { FiEye, FiEyeOff } from "react-icons/fi";

const LoginAdmin = () => {
  const [showPassword, setShowPassword] = useState(false);
  const { loginAdminError, loginAdmin, loginAdminStatus } = useAuthAdmin();
  const navigate = useNavigate();
  const {
    handleSubmit,
    register,
    formState: { errors },
    reset,
  } = useForm({
    resolver: zodResolver(loginAdminSchema),
  });

  useEffect(() => {
    if (loginAdminStatus === "resolved") {
      Swal.fire({
        title: "¡Bienvenido!",
        text: "Has iniciado sesión correctamente",
        icon: "success",
        confirmButtonText: "Genial",
        customClass: {
          confirmButton: "btn",
          buttonsStyling: false,
        },
      }).then((result) => {
        if (result.isConfirmed) {
          reset();
          setTimeout(() => {
            navigate("/admin");
          }, 300); // pequeño retardo para evitar corte brusco
        }
      });
    }
    if (loginAdminStatus === "rejected") {
      Swal.fire({
        title: "Error de inicio de sesión",
        text: loginAdminError || "Verifica tus credenciales",
        icon: "error",
        confirmButtonText: "Intentar de nuevo",
        customClass: {
          confirmButton: "btn",
          buttonsStyling: false,
        },
      });
    }
  }, [loginAdminStatus]);

  const onSubmit = async (dataForm) => {
    await loginAdmin(dataForm);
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
          placeholder="Usuario"
          {...register("username")}
        />
        <FaUser className="absolute left-0 top-2.5 text-white" />
      </div>
      {errors.username && (
        <div className="error-validation error-validation-bg ">
          {errors.username.message}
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
        <div className="error-validation error-validation-bg ">
          {errors.password.message}
        </div>
      )}

      <div className="flex justify-between items-center text-sm">
        <label className="flex items-center space-x-2">
          <input type="checkbox" />
          <span>Recordarme</span>
        </label>
        <Link to="/admin/recuperar" className="underline hover:text-gray-200">
          ¿Olvidaste tu contraseña?
        </Link>
      </div>

      <button
        type="submit"
        className="btn"
        disabled={loginAdmin === "pending"}
      >
        {loginAdmin === "pending"
          ? "Iniciando sesión..."
          : "Iniciar Sesión"}
      </button>
    </form>
  );
};

export default LoginAdmin;
