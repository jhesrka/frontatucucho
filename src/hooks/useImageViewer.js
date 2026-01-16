import { useState } from "react";

export function useImageViewer(images = []) {
  const [currentIndex, setCurrentIndex] = useState(0);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [modalImage, setModalImage] = useState(null);

  const openModal = (index) => {
    setCurrentIndex(index);
    setModalImage(images[index]);
    setIsModalOpen(true);
  };

  const closeModal = (e) => {
    if (!e || e.target === e.currentTarget) {
      setIsModalOpen(false);
      setModalImage(null);
    }
  };

  const nextImage = () => {
    const newIndex = (currentIndex + 1) % images.length;
    setCurrentIndex(newIndex);
    setModalImage(images[newIndex]);
  };

  const prevImage = () => {
    const newIndex = (currentIndex - 1 + images.length) % images.length;
    setCurrentIndex(newIndex);
    setModalImage(images[newIndex]);
  };

  return {
    currentImage: images[currentIndex],
    isModalOpen,
    modalImage,
    openModal,
    closeModal,
    nextImage,
    prevImage,
    hasMultiple: images.length > 1,
  };
}
