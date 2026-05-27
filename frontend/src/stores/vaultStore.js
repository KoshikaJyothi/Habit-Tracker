import { create } from "zustand";
import { api } from "../api/client";
import { getLocalDateString } from "../utils/date";

let saveTimer = null;

function scheduleSave(get, set) {
  clearTimeout(saveTimer);
  saveTimer = setTimeout(async () => {
    const { habits, completions, notes, theme, userName } = get();
    try {
      await api.saveData({
        habits,
        completions,
        notes,
        settings: { theme, userName },
      });
      set({ syncError: null });
    } catch (err) {
      console.error("Auto-save failed:", err);
      set({ syncError: err.message });
    }
  }, 1000);
}

export const useVaultStore = create((set, get) => ({
  habits: [],
  completions: {},
  notes: {},
  theme: "pastel",
  userName: "Friend",
  syncError: null,
  isLoading: false,

  applyData: (data) => {
    set({
      habits: data.habits || [],
      completions: data.completions || {},
      notes: data.notes || {},
      theme: data.settings?.theme || "pastel",
      userName: data.settings?.userName || "Friend",
    });
  },

  loadVault: async () => {
    set({ isLoading: true, syncError: null });
    try {
      const data = await api.getData();
      get().applyData(data);
    } catch (err) {
      set({ syncError: err.message });
      throw err;
    } finally {
      set({ isLoading: false });
    }
  },

  setTheme: (theme) => {
    set({ theme });
    scheduleSave(get, set);
  },

  setUserName: (userName) => {
    set({ userName });
    scheduleSave(get, set);
  },

  toggleHabit: (dateStr, habitId) => {
    set((state) => {
      const dayCompletions = state.completions[dateStr] || {};
      return {
        completions: {
          ...state.completions,
          [dateStr]: {
            ...dayCompletions,
            [habitId]: !dayCompletions[habitId],
          },
        },
      };
    });
    scheduleSave(get, set);
  },

  saveHabit: (updatedHabit) => {
    set((state) => {
      const index = state.habits.findIndex((h) => h.id === updatedHabit.id);
      if (index > -1) {
        const habits = [...state.habits];
        habits[index] = updatedHabit;
        return { habits };
      }
      return { habits: [...state.habits, updatedHabit] };
    });
    scheduleSave(get, set);
  },

  deleteHabit: (habitId) => {
    set((state) => {
      const habits = state.habits.filter((h) => h.id !== habitId);
      const completions = { ...state.completions };
      Object.keys(completions).forEach((date) => {
        if (completions[date]) {
          const dayData = { ...completions[date] };
          delete dayData[habitId];
          completions[date] = dayData;
        }
      });
      return { habits, completions };
    });
    scheduleSave(get, set);
  },

  saveNote: (dateStr, content, mood) => {
    set((state) => ({
      notes: {
        ...state.notes,
        [dateStr]: { content, mood },
      },
    }));
    scheduleSave(get, set);
  },

  deleteNote: (dateStr) => {
    set((state) => {
      const notes = { ...state.notes };
      delete notes[dateStr];
      return { notes };
    });
    scheduleSave(get, set);
  },

  exportData: () => {
    const { habits, completions, notes, theme, userName } = get();
    const backupData = { habits, completions, notes, settings: { theme, userName } };
    const jsonString = `data:text/json;charset=utf-8,${encodeURIComponent(
      JSON.stringify(backupData, null, 2)
    )}`;
    const anchor = document.createElement("a");
    anchor.setAttribute("href", jsonString);
    anchor.setAttribute("download", `auratrack_backup_${getLocalDateString()}.json`);
    document.body.appendChild(anchor);
    anchor.click();
    anchor.remove();
  },

  importData: async (importedJson) => {
    if (!importedJson.habits || !Array.isArray(importedJson.habits)) {
      return false;
    }
    const { theme, userName } = get();
    const payload = {
      habits: importedJson.habits,
      completions: importedJson.completions || {},
      notes: importedJson.notes || {},
      settings: {
        theme: importedJson.settings?.theme || theme,
        userName: importedJson.settings?.userName || userName,
      },
    };
    await api.saveData(payload);
    get().applyData(payload);
    return true;
  },

  resetAllData: async () => {
    const { data } = await api.resetData();
    get().applyData(data);
  },

  clear: () => {
    clearTimeout(saveTimer);
    set({
      habits: [],
      completions: {},
      notes: {},
      theme: "pastel",
      userName: "Friend",
      syncError: null,
      isLoading: false,
    });
  },
}));
