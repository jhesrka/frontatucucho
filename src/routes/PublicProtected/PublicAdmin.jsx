import { useAuthAdmin } from "../../context";
import { Navigate, Outlet } from "react-router";

function PublicAdmin({ children }) {
  const { isAuthAdmin } = useAuthAdmin();
  if (isAuthAdmin) return <Navigate to="/admin" />;
  return children ? children : <Outlet />;
}

export default PublicAdmin;
