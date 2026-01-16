import { useEffect } from "react";
import { useAuth } from "../../../context";
import useWalletStore from "../../../context/Wallet";
import Spinner from "../../../utils/Spinner";
import { FaWallet, FaExclamationTriangle } from "react-icons/fa";
import { capitalize } from "../../../utils";

function Billetera() {
  const { user } = useAuth();
  const {
    wallet,
    getWalletByUserId,
    loadingWallet,
    errorWallet,
    clearErrorWallet,
  } = useWalletStore();

  useEffect(() => {
    if (user?.id) {
      clearErrorWallet();
      getWalletByUserId(user.id);
    }
  }, [user?.id]);

  const balance = typeof wallet?.balance === "number" ? wallet.balance : 0;
  const balanceColor = balance > 0 ? "text-green-600" : "text-red-600";

  return (
    <div className="flex flex-col gap-2 items-center justify-center w-full max-w-md px-6 py-6 mx-auto mb-4 bg-white shadow-lg rounded-xl">
      <div className="flex items-center gap-2">
        <FaWallet className={`text-2xl ${balanceColor}`} />
        <h2 className="text-2xl font-bold text-center text-gray-800">
          Mi Billetera
        </h2>
      </div>
      <div className="flex gap-4">
        <p>
          {capitalize(user.name)} {capitalize(user.surname)}
        </p>
        <p className="font-bold">{user.email}</p>
      </div>

      <div className="text-center min-h-[50px]">
        {loadingWallet ? (
          <Spinner />
        ) : errorWallet ? (
          <div className="flex items-center gap-2 text-red-600 text-sm font-medium bg-red-50 px-4 py-2 rounded-md">
            <FaExclamationTriangle />
            <span>{errorWallet}</span>
          </div>
        ) : wallet ? (
          <h3 className="text-xl font-semibold text-gray-700">
            Saldo Actual:{" "}
            <span className={`${balanceColor} font-bold`}>
              ${balance.toFixed(2)}
            </span>
          </h3>
        ) : (
          <p className="text-sm text-gray-500">
            No se encontró la billetera asociada.
          </p>
        )}
      </div>
    </div>
  );
}

export default Billetera;
