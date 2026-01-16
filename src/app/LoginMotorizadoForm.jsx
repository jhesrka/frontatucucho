import LoginMotorizado from "../components/motorizado/login/LoginMotorizado";

function LoginMotorizadoForm() {
  return (
    <div
      className="min-h-screen flex items-center justify-center bg-cover bg-center w-dvw"
      style={{ backgroundImage: "url('/fondo.avif')" }}
    >
      <div className="bg-white/10 backdrop-blur-md p-3 rounded-2xl shadow-xl w-[90%] max-w-md text-white text-center">
        <LoginMotorizado />
      </div>
    </div>
  );
}

export default LoginMotorizadoForm;
