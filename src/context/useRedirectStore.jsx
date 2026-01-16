// src/stores/useRedirectStore.js
import { create } from "zustand";

export const useRedirectStore = create((set) => ({
  isRedirecting: false,
  setRedirecting: (value) => set({ isRedirecting: value }),
}));
