import { useAuthAdmin } from "../../context";
import { Navigate, Outlet } from "react-router";

function ProtectedAdmin({ children }) {
  const { isAuthAdmin } = useAuthAdmin();
  if (!isAuthAdmin) return <Navigate to="/loginadmin" />;
  return children ? children : <Outlet />;
}

export default ProtectedAdmin;
