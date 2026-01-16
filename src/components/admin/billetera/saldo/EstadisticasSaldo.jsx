import { TotalWalletBalance } from "./TotalWalletBalance";
import { WalletCountPositive } from "./WalletCountPositive";
import { WalletCountZero } from "./WalletCountZero";

function EstadisticasSaldo() {
  return (
    <div className="flex flex-wrap justify-center gap-6 font-bold text-lg">
      <div className="text-center bg-white/10 p-4 rounded-xl">
        <h2>Total de Billeteras</h2>
        <TotalWalletBalance />
      </div>
      <div className="text-center bg-white/10 p-4 rounded-xl">
        <h2>Usuarios con saldo</h2>
        <WalletCountPositive />
      </div>
      <div className="text-center bg-white/10 p-4 rounded-xl ">
        <h2>Usuarios sin saldo</h2>
        <WalletCountZero />
      </div>
    </div>
  );
}

export default EstadisticasSaldo;
