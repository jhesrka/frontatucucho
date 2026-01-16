import { useEffect } from "react";
import { useHandleExpiredToken } from "./utils/handleExpiredToken";
import { InstallPromptModal } from "./components/pwa/InstallPromptModal";
import { api, apiadmin, apimotorizado, setupInterceptors } from "./services";
import AppRouter from "./routes/AppRouter";

function App() {
  const handleExpiredToken = useHandleExpiredToken();

  useEffect(() => {
    setupInterceptors(api, handleExpiredToken, "user");
    setupInterceptors(apiadmin, handleExpiredToken, "admin");
    setupInterceptors(apimotorizado, handleExpiredToken, "motorizado");
  }, [handleExpiredToken]);

  return (
    <>
      <AppRouter />
      <InstallPromptModal />
    </>
  );
}

export default App;
