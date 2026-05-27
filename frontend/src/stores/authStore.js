import { create } from "zustand";
import { api, bindAuthToken } from "../api/client";

export const useAuthStore = create(
  (set, get) => ({
    user: null,
    token: null,
    initializing: true,

    /* ================= INIT ================= */

    init: async () => {
      try {
        const data = await api.session();

        set({
          user: data.user || null,
          token: data.token || null,
          initializing: false,
        });

        return data.user;
      } catch (err) {
        set({
          user: null,
          token: null,
          initializing: false,
        });

        return null;
      }
    },

    /* ================= LOGIN ================= */

    login: async (username, password) => {
      const data = await api.login(
        username,
        password
      );

      set({
        user: data.user,
        token: data.token,
        initializing: false,
      });

      return data.user;
    },

    /* ================= REGISTER ================= */

    register: async (
      username,
      password
    ) => {
      return await api.register(
        username,
        password
      );
    },

    /* ================= LOGOUT ================= */

    logout: async () => {
      try {
        await api.logout();
      } catch {}

      set({
        user: null,
        token: null,
        initializing: false,
      });
    },

    /* ================= RELOAD ================= */

    reload: async () => {
      try {
        const data = await api.session();

        set({
          user: data.user || null,
          token: data.token || null,
        });

        return data.user;
      } catch {
        set({
          user: null,
          token: null,
        });

        return null;
      }
    },

    isAuthenticated: () => {
      return !!get().user;
    },
  })
);

bindAuthToken(() =>
  useAuthStore.getState().token
);