import { create } from "zustand";
import { api, bindAuthToken } from "../api/client";

export const useAuthStore = create((set) => ({
  user: null,
  token: null,
  initializing: true,

  init: async () => {
    try {
      const { user, token } = await api.session();
      if (user) {
        set({ user, token: token || null, initializing: false });
        return user;
      }
      set({ user: null, token: null, initializing: false });
      return null;
    } catch {
      set({ user: null, token: null, initializing: false });
      return null;
    }
  },

  login: async (username, password) => {
    const { user, token } = await api.login(username, password);
    set({ user, token });
    return user;
  },

  register: async (username, password) => {
    const { user, token } = await api.register(username, password);
    set({ user, token });
    return user;
  },

  logout: async () => {
    try {
      await api.logout();
    } catch {
      /* session may already be gone */
    }
    set({ user: null, token: null });
  },
}));

bindAuthToken(() => useAuthStore.getState().token);
