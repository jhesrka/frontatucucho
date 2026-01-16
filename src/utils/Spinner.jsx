const Spinner = () => {
  return (
    <div className="flex items-center justify-center w-full h-full">
      <div className="relative w-8 h-8">
        {/* Fondo del spinner (gris claro) */}
        <div className="absolute inset-0 rounded-full border-4 border-gray-300 opacity-20" />
        {/* Borde animado (color y animación mejorados) */}
        <div className="absolute inset-0 rounded-full border-t-4 border-cyan-500 shadow-md animate-spin ease-linear duration-700" />
      </div>
    </div>
  );
};

export default Spinner;
