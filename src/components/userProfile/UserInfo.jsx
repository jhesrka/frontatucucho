import { useAuth } from "../../context";
import { capitalize } from "../../utils";

export const UserProfileHeader = ({ user }) => {
  if (!user) return null;

  return (
    <div className="flex gap-6 items-center justify-center text-center my-6">
      <img
        src={user.photoperfil}
        alt="Perfil"
        className="w-16 h-16 rounded-full shadow-lg object-cover"
      />
      <div>
        <h1 className="text-xl md:text-2xl font-bold">
          {capitalize(user.name)} {capitalize(user.surname)}
        </h1>
        <p className="text-gray-600">{user.email}</p>
      </div>
    </div>
  );
};
export const UserMiniCard = ({ actionText = "Recargar Billetera" }) => {
  const { user } = useAuth();

  if (!user) return null;

  return (
    <div className="flex items-center gap-3 mb-4">
      <img
        src={user.photoperfil}
        alt="Perfil"
        className="w-10 h-10 rounded-full object-cover"
      />
      <div>
        <p className="font-semibold">
          {capitalize(user.name)} {capitalize(user.surname)}
        </p>
        <span className="text-sm text-purple-600">{actionText}</span>
      </div>
    </div>
  );
};
