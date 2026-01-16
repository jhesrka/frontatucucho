import { Link } from "react-router-dom";
import LoginUser from "../components/usuario/login/LoginUser";

function LoginUserForm() {
  return (
    <>
      <div className="min-h-screen w-full bg-gray-100 flex items-center justify-center p-4">
        <div className="flex flex-col justify-center items-center rounded-lg bg-white gap-5 py-5 text-center w-full max-w-md">
          <Link to="/">
            <img className="w-48" src="/logo-atucucho.webp" alt="logo" />
          </Link>
          <LoginUser />
        </div>
      </div>
    </>
  );
}

export default LoginUserForm;
