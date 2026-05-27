import React, { useEffect } from "react";

import Sidebar from "./components/Sidebar";
import LockScreen from "./components/LockScreen";
import Dashboard from "./components/Dashboard";
import GridTracker from "./components/GridTracker";
import Analytics from "./components/Analytics";
import Journal from "./components/Journal";
import Settings from "./components/Settings";
import HabitModal from "./components/HabitModal";

import { Menu, X } from "lucide-react";

import { useAuthStore } from "./stores/authStore";
import { useVaultStore } from "./stores/vaultStore";
import { useUIStore } from "./stores/uiStore";

export default function App() {
  const user = useAuthStore((s) => s.user);
  const initializing = useAuthStore((s) => s.initializing);
  const initAuth = useAuthStore((s) => s.init);

  const theme = useVaultStore((s) => s.theme);
  const syncError = useVaultStore((s) => s.syncError);
  const loadVault = useVaultStore((s) => s.loadVault);

  const activeView = useUIStore((s) => s.activeView);

  const isSidebarOpen = useUIStore((s) => s.isSidebarOpen);
  const editingHabit = useUIStore((s) => s.editingHabit);
  const isAddModalOpen = useUIStore((s) => s.isAddModalOpen);

  const toggleSidebar = useUIStore((s) => s.toggleSidebar);
  const setSidebarOpen = useUIStore((s) => s.setSidebarOpen);

  const closeAddHabit = useUIStore((s) => s.closeAddHabit);
  const closeEditHabit = useUIStore((s) => s.closeEditHabit);

  const saveHabit = useVaultStore((s) => s.saveHabit);
  const deleteHabit = useVaultStore((s) => s.deleteHabit);

  useEffect(() => {
    initAuth().then((authUser) => {
      if (authUser) {
        loadVault();
      }
    });
  }, [initAuth, loadVault]);

  useEffect(() => {
    document.body.className = `theme-${theme}`;
  }, [theme]);

  const renderView = () => {
    switch (activeView) {
      case "dashboard":
        return <Dashboard />;

      case "grid":
        return <GridTracker />;

      case "analytics":
        return <Analytics />;

      case "diary":
        return <Journal />;

      case "settings":
        return <Settings />;

      default:
        return (
          <div className="p-10 text-[var(--text-primary)]">
            View not found.
          </div>
        );
    }
  };

  if (initializing) {
    return (
      <div className="flex min-h-screen items-center justify-center text-[var(--text-secondary)]">
        Loading...
      </div>
    );
  }

  if (!user) {
    return <LockScreen />;
  }

  return (
    <div className="relative flex h-screen overflow-hidden bg-[var(--bg-primary)]">

      {/* BACKGROUND */}
      <div
        className="bg-orbs pointer-events-none absolute inset-0"
        aria-hidden
      >
        <div className="orb orb-1" />
        <div className="orb orb-2" />
        <div className="orb orb-3" />
      </div>

      {/* ERROR */}
      {syncError && (
        <div className="fixed top-4 right-4 z-[200] max-w-sm rounded-xl border border-[var(--habit-coral)] bg-[var(--habit-bg-coral)] px-4 py-2 text-sm text-[var(--habit-coral)] shadow-lg">
          Sync failed: {syncError}
        </div>
      )}

      {/* MOBILE HEADER */}
      <header className="fixed top-0 left-0 right-0 z-[120] hidden h-[60px] items-center justify-between border-b border-[var(--border-color)] bg-[var(--bg-secondary)] px-5 backdrop-blur-xl max-lg:flex">

        <div className="text-lg font-bold text-[var(--text-primary)]">
          AuraTrack ✨
        </div>

        <button
          onClick={toggleSidebar}
          className="border-none bg-transparent text-[var(--text-primary)]"
        >
          {isSidebarOpen ? (
            <X size={24} />
          ) : (
            <Menu size={24} />
          )}
        </button>
      </header>

      {/* SIDEBAR */}
      <Sidebar />

      {/* OVERLAY */}
      {isSidebarOpen && (
        <div
          onClick={() => setSidebarOpen(false)}
          className="fixed inset-0 z-[99] bg-black/40 lg:hidden"
        />
      )}

      {/* MAIN */}
      <main className="relative flex min-w-0 flex-1 overflow-hidden">

        <div className="flex min-w-0 flex-1 flex-col overflow-y-auto overflow-x-hidden">
          {renderView()}
        </div>

      </main>

      {/* ADD MODAL */}
      {isAddModalOpen && (
        <HabitModal
          onClose={closeAddHabit}
          onSave={(habit) => {
            saveHabit(habit);
            closeAddHabit();
          }}
        />
      )}

      {/* EDIT MODAL */}
      {editingHabit && (
        <HabitModal
          habit={editingHabit}
          onClose={closeEditHabit}
          onSave={(habit) => {
            saveHabit(habit);
            closeEditHabit();
          }}
          onDelete={(habitId) => {
            deleteHabit(habitId);
            closeEditHabit();
          }}
        />
      )}
    </div>
  );
}