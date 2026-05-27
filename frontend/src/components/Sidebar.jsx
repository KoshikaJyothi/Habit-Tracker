import React from "react";
import { LayoutDashboard, CalendarDays, BarChart3, BookOpen, Settings, Lock } from "lucide-react";
import { useAuthStore } from "../stores/authStore";
import { useVaultStore } from "../stores/vaultStore";
import { useUIStore } from "../stores/uiStore";
import { cn } from "../utils/cn";

const THEME_GRADIENTS = {
  pastel: "bg-gradient-to-br from-[#fdfbf7] to-[#dfd8f7]",
  dark: "bg-gradient-to-br from-[#0b0d11] to-[#a78bfa]",
  forest: "bg-gradient-to-br from-[#f3f4ed] to-[#6b8f71]",
  synth: "bg-gradient-to-br from-[#0f051d] to-[#ec4899]",
};

const navItemBase =
  "flex w-full cursor-pointer items-center gap-4 rounded-[var(--radius-sm)] border border-transparent px-[18px] py-3.5 text-left font-medium text-[var(--text-secondary)] no-underline transition-all duration-200 hover:border-[var(--border-color)] hover:bg-[var(--bg-card)] hover:text-[var(--text-primary)]";

export default function Sidebar() {
  const activeView = useUIStore((s) => s.activeView);
  const setActiveView = useUIStore((s) => s.setActiveView);
  const isOpen = useUIStore((s) => s.isSidebarOpen);
  const theme = useVaultStore((s) => s.theme);
  const setTheme = useVaultStore((s) => s.setTheme);
  const logout = useAuthStore((s) => s.logout);
  const clearVault = useVaultStore((s) => s.clear);
  const resetUI = useUIStore((s) => s.resetUI);

  const handleLock = async () => {
    await logout();
    clearVault();
    resetUI();
  };
  const navItems = [
    { id: "dashboard", label: "Dashboard", icon: <LayoutDashboard size={20} /> },
    { id: "grid", label: "Grid Tracker", icon: <CalendarDays size={20} /> },
    { id: "analytics", label: "Analytics & Trends", icon: <BarChart3 size={20} /> },
    { id: "diary", label: "Diary & Notes", icon: <BookOpen size={20} /> },
    { id: "settings", label: "Settings", icon: <Settings size={20} /> },
  ];

  return (
    <aside
      className={cn(
        "sticky top-0 z-[100] flex h-screen w-[280px] shrink-0 flex-col justify-between border-r border-[var(--border-color)] bg-[var(--bg-secondary)] px-6 py-8 transition-[width,transform] duration-300 max-lg:fixed max-lg:top-[60px] max-lg:left-0 max-lg:h-[calc(100vh-60px)] max-lg:-translate-x-full max-lg:shadow-[10px_0_30px_rgba(0,0,0,0.05)]",
        isOpen && "max-lg:translate-x-0"
      )}
    >
      <div>
        <div className="mb-10 flex items-center gap-3 text-[22px] font-bold text-[var(--text-primary)]">
          <span className="bg-gradient-to-br from-[var(--accent-primary)] to-[var(--habit-rose)] bg-clip-text text-transparent">
            AuraTrack ✨
          </span>
        </div>

        <nav>
          <ul className="flex list-none flex-col gap-2">
            {navItems.map((item) => (
              <li key={item.id}>
                <button
                  onClick={() => setActiveView(item.id)}
                  className={cn(
                    navItemBase,
                    "border-none bg-transparent",
                    activeView === item.id &&
                      "border-[rgba(167,139,250,0.1)] bg-[var(--accent-secondary)] font-semibold text-[var(--text-primary)]"
                  )}
                >
                  {item.icon}
                  <span>{item.label}</span>
                </button>
              </li>
            ))}
          </ul>
        </nav>
      </div>

      <div className="mt-auto flex flex-col gap-4">
        <div className="flex flex-col gap-2">
          <span className="text-[11px] font-semibold tracking-wider text-[var(--text-secondary)] uppercase">
            Visual Theme
          </span>
          <div className="grid grid-cols-4 gap-2">
            {(["pastel", "dark", "forest", "synth"]).map((t) => (
              <button
                key={t}
                onClick={() => setTheme(t)}
                className={cn(
                  "flex h-7 w-full cursor-pointer items-center justify-center rounded-[var(--radius-xs)] border-2 border-transparent text-sm transition-[transform,border-color] duration-200 hover:-translate-y-0.5",
                  THEME_GRADIENTS[t],
                  theme === t && "border-[var(--text-primary)]"
                )}
                title={t === "pastel" ? "Aurora Pastel" : t === "dark" ? "Midnight Glass" : t === "forest" ? "Earthy Calm" : "Cyber Pop"}
                aria-label={`${t} theme`}
              >
                {theme === t && (t === "pastel" ? "🌸" : t === "dark" ? "🌌" : t === "forest" ? "🌲" : "⚡")}
              </button>
            ))}
          </div>
        </div>

        <button
          onClick={handleLock}
          className={cn(navItemBase, "mt-4 border-none bg-transparent text-[var(--habit-coral)]")}
        >
          <Lock size={20} />
          <span>Lock Vault</span>
        </button>
      </div>
    </aside>
  );
}
