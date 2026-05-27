import { create } from "zustand";

export const useUIStore = create((set) => ({
  activeView: "dashboard",
  isSidebarOpen: false,
  editingHabit: null,
  isAddModalOpen: false,

  setActiveView: (activeView) => set({ activeView, isSidebarOpen: false }),
  setSidebarOpen: (isSidebarOpen) => set({ isSidebarOpen }),
  toggleSidebar: () => set((s) => ({ isSidebarOpen: !s.isSidebarOpen })),
  openAddHabit: () => set({ isAddModalOpen: true }),
  closeAddHabit: () => set({ isAddModalOpen: false }),
  openEditHabit: (habit) => set({ editingHabit: habit }),
  closeEditHabit: () => set({ editingHabit: null }),
  resetUI: () =>
    set({
      activeView: "dashboard",
      isSidebarOpen: false,
      editingHabit: null,
      isAddModalOpen: false,
    }),
}));
