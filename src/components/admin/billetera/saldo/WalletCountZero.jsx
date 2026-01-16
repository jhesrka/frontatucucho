import { useEffect } from "react";
import useWalletStore from "../../../../context/Wallet";
import Spinner from "../../../../utils/Spinner";

export const WalletCountZero = () => {
  const {
    getCountZeroBalance,
    walletCountZero,
    loadingZeroCount,
    errorZeroCount,
    clearErrorZeroCount,
  } = useWalletStore();

  useEffect(() => {
    getCountZeroBalance();
    return () => clearErrorZeroCount();
  }, []);

  if (loadingZeroCount) return <Spinner />;
  if (errorZeroCount)
    return <p className="text-sm text-red-500">Error: {errorZeroCount}</p>;

  return (
    <>
      <p className="text-4xl font-extrabold text-red-200">
        {walletCountZero?.totalZeroBalance ?? "0"}
      </p>
      <p className="text-sm text-gray-300 mt-1">Saldo = 0</p>
    </>
  );
};
