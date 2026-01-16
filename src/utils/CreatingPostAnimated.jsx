const CreatingPostAnimated = ({ message = "Cargando...", textColor = "text-gray-600" }) => {
  return (
    <div className="flex flex-col items-center justify-center py-10">
      <p className={`text-sm mb-4 tracking-wide ${textColor}`}>
        {message}
      </p>

      <div className="relative w-24 h-24">
        {/* Imagen */}
        <div className="absolute top-0 left-0 w-8 h-8 bg-blue-400 rounded animate-drop [animation-delay:0s]"></div>
        {/* Texto */}
        <div className="absolute top-0 right-0 w-14 h-3 bg-gray-300 rounded animate-drop [animation-delay:0.2s]"></div>
        {/* Botón */}
        <div className="absolute bottom-0 left-2 w-6 h-6 bg-green-400 rounded-full animate-drop [animation-delay:0.4s]"></div>
        {/* Icono */}
        <div className="absolute bottom-0 right-2 w-4 h-4 bg-yellow-400 rounded animate-drop [animation-delay:0.6s]"></div>
      </div>
    </div>
  );
};

export default CreatingPostAnimated;
