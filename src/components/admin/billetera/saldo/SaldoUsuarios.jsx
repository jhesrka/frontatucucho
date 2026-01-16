import { SubtractBalanceForm } from "./SubtractBalanceForm";
import { ActivateWalletButton } from "./ActivateWalletButton";
import { BlockWalletButton } from "./BlockWalletButton";

function SaldoUsuarios() {
  return (
    <div className="flex justify-between gap-5 flex-nowrap">
      <ActivateWalletButton />
      <BlockWalletButton />
      <SubtractBalanceForm />
    </div>
  );
}

export default SaldoUsuarios;
