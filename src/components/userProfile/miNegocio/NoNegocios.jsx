import Lottie from "react-lottie-player";
import newAnimation from "./Animation - 1750903193668.json";

export default function NoNegocios() {
  return (
    <div className="flex flex-col items-center justify-center p-10 bg-white rounded-3xl shadow-2xl max-w-2xl mx-auto text-center border border-gray-200">
      <Lottie
        loop
        animationData={newAnimation}
        play
        style={{ width: 240, height: 240 }}
      />

      <h2 className="text-3xl md:text-4xl font-extrabold mt-4 mb-3 text-[#1E3A8A] leading-snug">
        ¿Tienes un negocio en Atucucho?
      </h2>

      <p className="text-gray-700 text-lg md:text-xl font-medium leading-relaxed max-w-lg mb-4">
        <span className="text-[#10B981] font-semibold">Más de 1000 personas</span> en Atucucho ya usan nuestra app para comprar.
        Tu negocio podría ser el siguiente en aumentar sus ventas sin complicarte.
      </p>

      <p className="text-[#F97316] text-base font-semibold">
        Tú solo preparas, nosotros entregamos. Ganas más sin preocuparte.
      </p>

      <div className="mt-8">
        <span
          onClick={() => {
            window.scrollTo({ top: 0, behavior: "smooth" });
          }}
          className="inline-block bg-[#10B981] hover:bg-[#059669] text-white text-lg font-bold px-8 py-3 rounded-full shadow-md cursor-pointer transition transform hover:scale-105"
        >
          Registrar mi negocio
        </span>
      </div>
    </div>
  );
}
