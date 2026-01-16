import { useEffect } from "react";
import useWalletStore from "../../../../context/Wallet";
import Spinner from "../../../../utils/Spinner";

export const WalletCountPositive = () => {
  const {
    getCountPositiveBalance,
    walletCountPositive,
    loadingPositiveCount,
    errorPositiveCount,
    clearErrorPositiveCount,
  } = useWalletStore();

  useEffect(() => {
    getCountPositiveBalance();
    return () => clearErrorPositiveCount();
  }, []);

  if (loadingPositiveCount) return <Spinner />;
  if (errorPositiveCount)
    return <p className="text-sm text-red-500">Error: {errorPositiveCount}</p>;

  return (
    <>
      <p className="text-4xl font-extrabold text-green-400">
        {walletCountPositive?.totalPositiveBalance ?? "0"}
      </p>
      <p className="text-sm text-gray-300 mt-1">Saldo mayor a 0</p>
    </>
  );
};
