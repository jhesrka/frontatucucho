import { Swiper, SwiperSlide } from "swiper/react";
import "swiper/css";
import Storie from "./Storie";

const MobileStoriesSlider = ({ stories }) => {
  return (
    <Swiper spaceBetween={10} slidesPerView={2.9} className="w-full px-4">
      {stories.map((storie) => (
        <SwiperSlide key={storie.id}>
          <div
            onClick={(e) => {
              e.stopPropagation();
              // Aquí haremos que se abra el modal dentro de Storie
              // Pasaremos esta prop para abrir modal desde Storie
            }}
          >
            <Storie storie={storie} isMobile />
          </div>
        </SwiperSlide>
      ))}
    </Swiper>
  );
};

export default MobileStoriesSlider;
