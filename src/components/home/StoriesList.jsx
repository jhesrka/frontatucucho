import { useEffect, useRef, useState } from "react";
import { useStorie } from "../../context";
import { CreatingPostAnimated, capitalize } from "../../utils";
import Storie from "./stories/Storie";
import { FaRegHeart, FaTimes, FaChevronLeft, FaChevronRight } from "react-icons/fa";

const StoriesList = () => {
  const { stories, loadingGet, getStories } = useStorie();
  const scrollContainerRef = useRef(null);

  // --- Global Story Modal State ---
  const [currentStoryIndex, setCurrentStoryIndex] = useState(null);
  const isModalOpen = currentStoryIndex !== null;
  const activeStory = isModalOpen ? stories[currentStoryIndex] : null;

  // --- Time Ago Logic ---
  const [timeAgo, setTimeAgo] = useState("");
  useEffect(() => {
    if (activeStory?.createdAt) {
      const diff = new Date() - new Date(activeStory.createdAt);
      const minutes = Math.floor(diff / 60000);
      const hours = Math.floor(minutes / 60);
      if (hours > 0) setTimeAgo(`hace ${hours} h`);
      else setTimeAgo(`hace ${minutes} min`);
    }
  }, [activeStory]);

  // --- Navigation Handlers ---
  const closeStory = () => setCurrentStoryIndex(null);

  const nextStory = (e) => {
    e?.stopPropagation();
    if (currentStoryIndex !== null && currentStoryIndex < stories.length - 1) {
      setCurrentStoryIndex(currentStoryIndex + 1);
    } else {
      closeStory(); // Close if at end
    }
  };

  const prevStory = (e) => {
    e?.stopPropagation();
    if (currentStoryIndex !== null && currentStoryIndex > 0) {
      setCurrentStoryIndex(currentStoryIndex - 1);
    }
  };

  // --- Actions ---
  const openWhatsapp = (e) => {
    e?.stopPropagation();
    let phone = activeStory?.user?.whatsapp || "";
    phone = phone.replace(/\D/g, "");
    if (phone.startsWith("0")) phone = phone.slice(1);
    const full = phone.startsWith("593") ? phone : `593${phone}`;
    if (full.length >= 10) window.open(`https://wa.me/${full}`, "_blank");
  };

  useEffect(() => {
    getStories();
  }, []);

  // --- Horizontal Scroll Logic ---
  const scrollByAmount = (amount) => {
    if (scrollContainerRef.current) {
      scrollContainerRef.current.scrollBy({
        left: amount,
        behavior: "smooth",
      });
    }
  };

  // (Optional mouse drag logic omitted for brevity, keeping native scroll)

  return (
    <>
      <div className="relative">
        <button
          onClick={() => scrollByAmount(-200)}
          className="hidden md:flex absolute left-0 top-1/2 transform -translate-y-1/2 z-10 bg-white bg-opacity-80 rounded-full p-2 shadow-md hover:bg-opacity-100"
        >
          &#8592;
        </button>
        <button
          onClick={() => scrollByAmount(200)}
          className="hidden md:flex absolute right-0 top-1/2 transform -translate-y-1/2 z-10 bg-white bg-opacity-80 rounded-full p-2 shadow-md hover:bg-opacity-100"
        >
          &#8594;
        </button>

        <div
          ref={scrollContainerRef}
          className="flex overflow-x-auto space-x-4 px-4 py-2 scroll-smooth snap-x snap-mandatory rounded-xl shadow-md border bg-white select-none"
          style={{
            scrollbarWidth: "none",
            msOverflowStyle: "none",
            WebkitOverflowScrolling: "touch",
            cursor: "grab",
          }}
        >
          {stories.map((storie, index) => (
            <div key={storie.id} className="flex-shrink-0 snap-start" style={{ minWidth: "7rem" }}>
              <Storie storie={storie} onOpen={() => setCurrentStoryIndex(index)} />
            </div>
          ))}
        </div>
      </div>

      {loadingGet && <CreatingPostAnimated message="Cargando Stories..." />}

      {!loadingGet && stories.length === 0 && (
        <div className="text-center py-4 text-gray-500">No hay publicaciones disponibles.</div>
      )}

      {/* --- GLOBAL STORY MODAL (Overlay) --- */}
      {isModalOpen && activeStory && (
        <div className="fixed inset-0 z-[9999] bg-black flex items-center justify-center animate-fade-in">

          {/* Backdrop Blur (Desktop) */}
          <div className="absolute inset-0 hidden md:block opacity-30 blur-2xl pointer-events-none">
            <img src={activeStory.imgstorie} className="w-full h-full object-cover" alt="" />
          </div>

          {/* Main Viewer */}
          <div className="relative w-full h-full md:w-[450px] md:h-[90vh] md:rounded-2xl bg-black md:shadow-2xl overflow-hidden flex flex-col">

            {/* Progress Bar */}
            <div className="absolute top-0 left-0 right-0 z-20 flex gap-1 p-2 pt-3">
              {stories.map((s, idx) => (
                <div key={s.id} className="h-1 flex-1 bg-white/30 rounded-full overflow-hidden">
                  <div
                    className={`h-full bg-white transition-all duration-300 ${idx < currentStoryIndex ? "w-full" :
                        idx === currentStoryIndex ? "w-full animate-progress origin-left" : "w-0"
                      }`}
                  ></div>
                </div>
              ))}
            </div>

            {/* Header */}
            <div className="absolute top-4 left-0 right-0 z-20 flex items-center justify-between px-4 mt-2">
              <div className="flex items-center gap-3">
                <img
                  src={activeStory.user?.photoperfil || "/user.webp"}
                  className="w-10 h-10 rounded-full border border-white/50 object-cover"
                  alt="profile"
                />
                <div className="flex flex-col text-white drop-shadow-md">
                  <span className="text-sm font-bold leading-none">
                    {capitalize(activeStory.user?.name || "")} {capitalize(activeStory.user?.surname || "")}
                  </span>
                  <span className="text-xs opacity-80">{timeAgo}</span>
                </div>
              </div>

              <button onClick={closeStory} className="text-white text-3xl opacity-80 hover:opacity-100 p-2">
                <FaTimes />
              </button>
            </div>

            {/* Main Content */}
            <div className="flex-1 relative flex items-center justify-center bg-zinc-900 select-none">
              {/* Click Zones */}
              <div className="absolute inset-y-0 left-0 w-1/3 z-10 cursor-pointer" onClick={prevStory}></div>
              <div className="absolute inset-y-0 right-0 w-1/3 z-10 cursor-pointer" onClick={nextStory}></div>

              <img
                src={activeStory.imgstorie}
                className="w-full h-full object-contain max-h-screen md:max-h-full pointer-events-none"
                alt="story content"
              />

              {activeStory.description && (
                <div className="absolute bottom-24 inset-x-0 p-4 text-center z-10 pointers-events-none">
                  <p className="text-white text-lg font-medium drop-shadow-lg bg-black/30 backdrop-blur-sm inline-block px-4 py-2 rounded-xl">
                    {capitalize(activeStory.description)}
                  </p>
                </div>
              )}
            </div>

            {/* Footer */}
            <div className="absolute bottom-0 left-0 right-0 z-20 bg-gradient-to-t from-black/90 via-black/50 to-transparent p-4 pb-6 flex items-center justify-between">
              <div className="flex-1 mr-4">
                <div className="bg-white/10 border border-white/20 rounded-full px-4 py-3 text-white text-sm backdrop-blur-md cursor-pointer hover:bg-white/20 transition-colors"
                  onClick={openWhatsapp}>
                  Enviar mensaje...
                </div>
              </div>

              {/* No Like Button - Only Share/Contact */}
              <div className="flex items-center gap-4 text-white">
                <button onClick={openWhatsapp} className="flex flex-col items-center gap-1 transition-transform active:scale-90">
                  <img src="/iconowhatsapp.png" className="w-8 h-8" alt="wa" />
                </button>
              </div>
            </div>

            {/* Desktop Arrows */}
            {currentStoryIndex > 0 && (
              <button
                className="hidden md:flex absolute top-1/2 left-4 -translate-y-1/2 z-30 bg-white/10 hover:bg-white/30 p-2 rounded-full text-white backdrop-blur-md transition-all"
                onClick={prevStory}
              >
                <FaChevronLeft size={24} />
              </button>
            )}

            {currentStoryIndex < stories.length - 1 && (
              <button
                className="hidden md:flex absolute top-1/2 right-4 -translate-y-1/2 z-30 bg-white/10 hover:bg-white/30 p-2 rounded-full text-white backdrop-blur-md transition-all"
                onClick={nextStory}
              >
                <FaChevronRight size={24} />
              </button>
            )}

          </div>
        </div>
      )}
    </>
  );
};

export default StoriesList;
