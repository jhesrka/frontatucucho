import { Route, Routes, Navigate } from "react-router-dom";
import {
  Protected,
  ProtectedAdmin,
  ProtectedMotorizado,
  Public,
  PublicAdmin,
  PublicMotorizado,
} from "./PublicProtected";

//LOGIN
import LoginUserForm from "../app/LoginUserForm";
import LoginAdminForm from "../app/LoginAdminForm";
import LoginMotorizadoForm from "../app/LoginMotorizadoForm";

import Home from "../app/Home";
import Negocios from "../app/Negocios";
import Dashboard from "../app/Dashboard";
import PostDetail from "../components/home/PostDetail";
import MainLayout from "../layouts/MainLayout";
import {
  UserContenido,
  UserMiNegocio,
  UserPerfil,
  UserSaldo,
  UserSuscription,
  UserMisPedidos,
} from "../components/userProfile";
import VistaRestaurante from "../components/negocios/VistaRestaurante";
import VistaCategoriaNegocios from "../components/negocios/VistaCategoriaNegocios";
import UserMisProductos from "../components/userProfile/UserMisProductos";
import UbicacionCliente from "../components/negocios/UbicacionCliente";
import RegisterUserForm from "../app/RegisterUserForm";
import {
  AdminForgotPassword,
  AdminResetPassword,
  MotorizadoForgotPassword,
  MotorizadoResetPassword,
  UserForgotPassword,
  UserResetPasswordForm,
} from "../components/admin";
import HeaderNav from "../components/motorizado/layout/HeaderNav";
import MotoristaLayout from "../components/motorizado/layout/MotoristaLayout";
import BusinessLogin from "../components/business/BusinessLogin";
import BusinessSelect from "../components/business/BusinessSelect";
import BusinessLayout from "../components/business/BusinessLayout";
import BusinessDashboard from "../components/business/BusinessDashboard";
import PendingOrders from "../components/business/orders/PendingOrders";
import OrdersHistory from "../components/business/orders/OrdersHistory";
import BusinessFinance from "../components/business/finance/BusinessFinance";
import { ProtectedBusiness } from "./PublicProtected";

function AppRouter() {
  return (
    <Routes>
      {/* USUARIO */}

      <Route element={<Public />}>
        <Route path="/login" element={<LoginUserForm />} />
        <Route path="/register" element={<RegisterUserForm />} />
        <Route path="/user/recuperar" element={<UserForgotPassword />} />
        <Route path="/user/restablecer" element={<UserResetPasswordForm />} />
      </Route>
      <Route element={<Protected />}>
        <Route path="/" element={<MainLayout />}>
          <Route index element={<Home />} />
          <Route path="/posts/:id" element={<PostDetail />} />
          <Route path="/perfil" element={<UserPerfil />} />
          <Route path="/saldo" element={<UserSaldo />} />
          <Route path="/contenido" element={<UserContenido />} />
          <Route path="/mi-negocio" element={<UserMiNegocio />} />
          <Route path="/mis-pedidos" element={<UserMisPedidos />} />
          <Route path="/mi-suscription" element={<UserSuscription />} />
          <Route path="/negocio/:id/productos" element={<UserMisProductos />} />
          <Route path="/negocios" element={<Negocios />} />
          <Route
            path="/categoria/:categoriaId"
            element={<VistaCategoriaNegocios />}
          />
          <Route path="/negocio/:negocioId" element={<VistaRestaurante />} />
        </Route>
      </Route>

      {/* ADMINISTRADOR */}

      <Route element={<PublicAdmin />}>
        <Route path="/loginadmin" element={<LoginAdminForm />} />
        <Route path="/admin/recuperar" element={<AdminForgotPassword />} />
        <Route path="/admin/restablecer" element={<AdminResetPassword />} />
      </Route>
      <Route element={<ProtectedAdmin />}>
        <Route path="/admin" element={<Dashboard />} />
      </Route>

      {/* MOTORIZADO */}

      <Route element={<PublicMotorizado />}>
        <Route path="/loginmotorizado" element={<LoginMotorizadoForm />} />
        <Route
          path="/motorizado/recuperar"
          element={<MotorizadoForgotPassword />}
        />
        <Route
          path="/motorizado/restablecer"
          element={<MotorizadoResetPassword />}
        />
      </Route>
      <Route element={<ProtectedMotorizado />}>
        <Route path="/motorizado" element={<MotoristaLayout />} />
      </Route>

      {/* BUSINESS */}
      <Route path="/business/login" element={<BusinessLogin />} />
      <Route element={<ProtectedBusiness />}>
        <Route path="/business/select" element={<BusinessSelect />} />
        <Route path="/business/dashboard" element={<Navigate to="/business/select" replace />} />
        <Route path="/business/dashboard/:id" element={<BusinessLayout />}>
          <Route index element={<BusinessDashboard />} />
          <Route path="orders/pending" element={<PendingOrders />} />
          <Route path="orders/history" element={<OrdersHistory />} />
          <Route path="finance" element={<BusinessFinance />} />
        </Route>
      </Route>

      <Route path="/localizacion" element={<UbicacionCliente />} />
    </Routes>
  );
}

export default AppRouter;
