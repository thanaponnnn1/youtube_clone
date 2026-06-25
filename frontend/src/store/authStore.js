import { create } from "zustand";

const useAuthStore = create((set) => ({
  user: null,
  isAuthenticated: false,
  isLoadingAuth: true, // ตอน app โหลดครั้งแรก

  setUser: (userData) =>
    set({
      user: userData,
      isAuthenticated: !!userData,
      isLoadingAuth: false,
    }),

  clearUser: () =>
    set({
      user: null,
      isAuthenticated: false,
      isLoadingAuth: false,
    }),

  setLoadingAuth: (value) =>
    set({ isLoadingAuth: value }),
}));

export default useAuthStore;