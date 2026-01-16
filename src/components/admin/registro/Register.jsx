import { useState } from "react";
import RegisterAdministrador from "./RegisterAdministrador";
import RegisterMotorizado from "./RegisterMotorizado";

const Register = () => {
  const [formularioActivo, setFormularioActivo] = useState("admin");

  return (
    <div
      className="min-h-dvh bg-cover bg-center px-4 py-10 flex flex-col items-center"
      style={{ backgroundImage: "url('/fondo.avif')" }}
    >
      {/* Menú en la parte superior, estático */}
      <div className="mb-6 flex justify-center gap-4">
        <button
          onClick={() => setFormularioActivo("admin")}
          className={`px-6 py-2 rounded-xl font-semibold transition duration-300 ${
            formularioActivo === "admin"
              ? "bg-white text-black shadow-md"
              : "bg-white/10 text-white border border-white/20"
          }`}
        >
          Registrar Asistente
        </button>
        <button
          onClick={() => setFormularioActivo("motorizado")}
          className={`px-6 py-2 rounded-xl font-semibold transition duration-300 ${
            formularioActivo === "motorizado"
              ? "bg-white text-black shadow-md"
              : "bg-white/10 text-white border border-white/20"
          }`}
        >
          Registrar Motorizado
        </button>
      </div>

      {/* Formulario centrado horizontalmente */}
      <div className="bg-white/10 backdrop-blur-md p-6 rounded-2xl max-w-2xl w-full text-white">
        <h2 className="text-2xl font-bold mb-6 text-center">
          {formularioActivo === "admin"
            ? "Registro Asistente"
            : "Registro Motorizado"}
        </h2>

        {formularioActivo === "admin" && <RegisterAdministrador />}
        {formularioActivo === "motorizado" && <RegisterMotorizado />}
      </div>
    </div>
  );
};

export default Register;
