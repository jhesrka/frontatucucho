import Swal from "sweetalert2";
import { useUserAdminStore } from "../../../../context";

function ExportUsersCSV() {
  const { exportUsersToCSV, exportUsersToCSVError } = useUserAdminStore();

  const handleExport = async () => {
    try {
      await exportUsersToCSV();
      Swal.fire({
        title: "Éxito",
        text: "El archivo CSV se descargó correctamente.",
        icon: "success",
        confirmButtonText: "Entendido",
        customClass: {
          confirmButton: "btn", // Aplica tu clase personalizada para el botón
        },
        buttonsStyling: false, // Para que se usen tus estilos y no los de SweetAlert2
      });
    } catch (err) {
      Swal.fire({
        title: "Error",
        text: err.message || "Ocurrió un error al descargar el archivo CSV.",
        icon: "error",
        confirmButtonText: "Entendido",
        customClass: {
          confirmButton: "btn", // Aplica tu estilo
        },
        buttonsStyling: false, // Usa tu estilo personalizado
      });
    }
  };

  return (
    <div className="w-max">
      <button
        onClick={handleExport}
        disabled={exportUsersToCSVError}
        className="btn bg-green-600  hover:bg-green-700 "
      >
        {exportUsersToCSVError ? "Exportando..." : "Exportar CSV"}
      </button>
    </div>
  );
}

export default ExportUsersCSV;
