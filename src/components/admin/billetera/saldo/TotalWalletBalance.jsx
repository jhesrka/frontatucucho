import { useEffect } from "react";
import useWalletStore from "../../../../context/Wallet";
import Spinner from "../../../../utils/Spinner";

export const TotalWalletBalance = () => {
  const {
    getTotalBalance,
    loadingTotalBalance,
    errorTotalBalance,
    clearErrorTotalBalance,
    walletTotal, // accedemos aquí con el hook
  } = useWalletStore();

  useEffect(() => {
    getTotalBalance();
    return () => clearErrorTotalBalance();
  }, []);

  if (loadingTotalBalance)
    return (
      <Spinner/>
    );

  if (errorTotalBalance)
    return <p className="text-red-500 text-sm">Error: {errorTotalBalance}</p>;

  return (
    <>
      <p className="text-xl font-extrabold btn bg-slate-900  text-yellow-400">
        ${walletTotal?.totalBalance?.toFixed(2) ?? "0.00"}
      </p>
      <p className="text-sm btn bg-slate-600 mt-1">Saldo en Billeteras</p>
    </>
  );
};
