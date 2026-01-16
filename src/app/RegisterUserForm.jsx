import { Link } from "react-router-dom";
import RegisterUser from "../components/usuario/registro/RegisterUser";

function RegisterUserForm() {
  return (
    <div className=" w-full bg-gray-100 flex items-center justify-center p-4">
      <div className="bg-white w-full max-w-lg rounded-2xl shadow-lg px-4 py-8 overflow-auto">
        <div className="flex justify-center mb-2">
          <Link to="/">
            <img className="w-48" src="/logo-atucucho.webp" alt="Logo" />
          </Link>
        </div>
        <RegisterUser />
      </div>
    </div>
  );
}

export default RegisterUserForm;
