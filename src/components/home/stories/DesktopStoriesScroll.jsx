import { Swiper, SwiperSlide } from "swiper/react";
import "swiper/css";
import Storie from "./Storie";

const MobileStoriesSlider = ({ stories }) => {
  return (
    <Swiper spaceBetween={10} slidesPerView={2.9} className="w-full px-4">
      {stories.map((storie) => (
        <SwiperSlide key={storie.id}>
          <Storie storie={storie} />
        </SwiperSlide>
      ))}
    </Swiper>
  );
};

export default MobileStoriesSlider;
