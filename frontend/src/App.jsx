import React, { useState, useEffect } from "react";
import Sidebar from "./components/Sidebar";
import LockScreen from "./components/LockScreen";
import Dashboard from "./components/Dashboard";
import GridTracker from "./components/GridTracker";
import Analytics from "./components/Analytics";
import Journal from "./components/Journal";
import Settings from "./components/Settings";
import HabitModal from "./components/HabitModal";
import { encryptDataWithKeyAndSalt, decryptDataWithKey, deriveKeyFromPassword, generateRandomSalt, extractSaltFromPayload } from "./utils/crypto";
import { Menu, X } from "lucide-react";
import { getLocalDateString } from "./utils/date";
import { cn } from "./utils/cn";

// Helper to generate template mock data for new users
const generateDefaultData = () => {
  const today = new Date();
  const formatDate = (offset) => {
    const d = new Date(today);
    d.setDate(today.getDate() - offset);
    return getLocalDateString(d);
  };

  const initialHabits = [
    { id: "water", name: "Drink Water (8 glasses)", description: "Daily hydration target of 2.5 Liters", color: "sky", isArchived: false, createdAt: formatDate(0) },
    { id: "read", name: "Read 10 Pages", description: "Improvement books & daily learning", color: "lavender", isArchived: false, createdAt: formatDate(0) },
    { id: "workout", name: "Morning Yoga / Workout", description: "30 mins core strength or stretching", color: "coral", isArchived: false, createdAt: formatDate(0) },
    { id: "meditate", name: "Mindful Meditation", description: "10 mins breathing & quiet sitting", color: "rose", isArchived: false, createdAt: formatDate(0) },
    { id: "journal", name: "Log Reflections & Diary", description: "Daily mood tracking & journal notes", color: "daffodil", isArchived: false, createdAt: formatDate(0) }
  ];

  return {
    habits: initialHabits,
    completions: {},
    notes: {},
    settings: {
      theme: "pastel",
      userName: "Achiever"
    }
  };
};

export default function App() {
  // Authentication state
  const [password, setPassword] = useState(null);
  const [cryptoKey, setCryptoKey] = useState(null);
  const [salt, setSalt] = useState(null);
  const [activeUser, setActiveUser] = useState(null);

  // App core state (populated post decryption)
  const [habits, setHabits] = useState([]);
  const [completions, setCompletions] = useState({});
  const [notes, setNotes] = useState({});
  const [theme, setTheme] = useState("pastel");
  const [userName, setUserName] = useState("Friend");

  // UI state
  const [activeView, setActiveView] = useState("dashboard");
  const [initializing, setInitializing] = useState(true);
  const [editingHabit, setEditingHabit] = useState(null);
  const [isAddModalOpen, setIsAddModalOpen] = useState(false);
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);

  // Auto-login on mount if a session is saved
  useEffect(() => {
    const savedUser = localStorage.getItem("auratrack_session_user");
    const savedPass = localStorage.getItem("auratrack_session_pass");
    if (savedUser && savedPass) {
      handleUnlock(savedUser, savedPass).finally(() => setInitializing(false));
    } else {
      setInitializing(false);
    }
  }, []);

  // Sync theme class name to the body tag
  useEffect(() => {
    document.body.className = `theme-${theme}`;
  }, [theme]);

  // Handle successful decryption/authentication
  const handleUnlock = async (username, masterPassword) => {
    const cleanUser = username.trim().toLowerCase();
    
    // Get the users database
    const usersStr = localStorage.getItem("auratrack_users") || "{}";
    const users = JSON.parse(usersStr);
    
    let userRecord = users[cleanUser];
    
    // Failsafe migration check (if old single-user database exists in browser and matches password)
    const oldHash = localStorage.getItem("auratrack_auth_hash");
    if (!userRecord && oldHash) {
      const oldVault = localStorage.getItem("auratrack_vault") || "";
      userRecord = {
        authHash: oldHash,
        encryptedVault: oldVault
      };
      users[cleanUser] = userRecord;
      localStorage.setItem("auratrack_users", JSON.stringify(users));
      localStorage.removeItem("auratrack_auth_hash");
      localStorage.removeItem("auratrack_vault");
    }

    if (!userRecord) {
      alert("Database error: Account record missing. Please register.");
      return;
    }

    // 1. Get or generate user-specific salt
    let activeSalt = userRecord.vaultSalt;
    if (!activeSalt) {
      // If the record has no salt (migrated data), try to extract it from payload
      if (userRecord.encryptedVault) {
        activeSalt = extractSaltFromPayload(userRecord.encryptedVault);
      }
      if (!activeSalt) {
        activeSalt = generateRandomSalt();
      }
      userRecord.vaultSalt = activeSalt;
      localStorage.setItem("auratrack_users", JSON.stringify(users));
    }

    try {
      // 2. Derive encryption key
      const derivedKey = await deriveKeyFromPassword(masterPassword, activeSalt);
      
      if (userRecord.encryptedVault) {
        // Decrypt using pre-derived key
        const decrypted = await decryptDataWithKey(userRecord.encryptedVault, derivedKey);
        
        setHabits(decrypted.habits || []);
        setCompletions(decrypted.completions || {});
        setNotes(decrypted.notes || {});
        
        if (decrypted.settings) {
          setTheme(decrypted.settings.theme || "pastel");
          setUserName(decrypted.settings.userName || username.charAt(0).toUpperCase() + username.slice(1));
        }
      } else {
        // Seed default habits
        const defaultData = generateDefaultData();
        // Customize greeting with capitalized username
        defaultData.settings.userName = username.charAt(0).toUpperCase() + username.slice(1);
        
        setHabits(defaultData.habits);
        setCompletions(defaultData.completions);
        setNotes(defaultData.notes);
        setTheme(defaultData.settings.theme);
        setUserName(defaultData.settings.userName);

        const encrypted = await encryptDataWithKeyAndSalt(defaultData, derivedKey, activeSalt);
        userRecord.encryptedVault = encrypted;
        localStorage.setItem("auratrack_users", JSON.stringify(users));
      }

      // Save states
      setPassword(masterPassword);
      setCryptoKey(derivedKey);
      setSalt(activeSalt);
      setActiveUser(cleanUser);

      // Save login session
      localStorage.setItem("auratrack_session_user", cleanUser);
      localStorage.setItem("auratrack_session_pass", masterPassword);
    } catch (err) {
      console.error(err);
      alert("Failed to decrypt vault. Password may be incorrect or storage corrupted.");
      handleLock();
    }
  };

  // Lock the database (logs out and wipes session)
  const handleLock = () => {
    localStorage.removeItem("auratrack_session_user");
    localStorage.removeItem("auratrack_session_pass");
    setPassword(null);
    setCryptoKey(null);
    setSalt(null);
    setActiveUser(null);
    setHabits([]);
    setCompletions({});
    setNotes({});
    setTheme("pastel");
    setUserName("Friend");
    setActiveView("dashboard");
    setIsSidebarOpen(false);
  };

  // Write changes back to secure localStorage with 1-second debounce (prevents lags while typing diary entries)
  useEffect(() => {
    if (!password || !cryptoKey || !salt || !activeUser) return;

    const timer = setTimeout(async () => {
      try {
        const payload = {
          habits,
          completions,
          notes,
          settings: {
            theme,
            userName
          }
        };
        const encrypted = await encryptDataWithKeyAndSalt(payload, cryptoKey, salt);
        
        // Save back into specific user record in the users database
        const usersStr = localStorage.getItem("auratrack_users") || "{}";
        const users = JSON.parse(usersStr);
        
        if (users[activeUser]) {
          users[activeUser].encryptedVault = encrypted;
          users[activeUser].vaultSalt = salt;
          localStorage.setItem("auratrack_users", JSON.stringify(users));
        }
      } catch (err) {
        console.error("Secured auto-save failed:", err);
      }
    }, 1000);

    return () => clearTimeout(timer);
  }, [habits, completions, notes, theme, userName, password, cryptoKey, salt, activeUser]);

  // Habit completion toggle helper
  const handleToggleHabit = (dateStr, habitId) => {
    setCompletions((prev) => {
      const dayCompletions = prev[dateStr] || {};
      const updatedDayCompletions = {
        ...dayCompletions,
        [habitId]: !dayCompletions[habitId]
      };
      return {
        ...prev,
        [dateStr]: updatedDayCompletions
      };
    });
  };

  // Habit management operations
  const handleSaveHabit = (updatedHabit) => {
    setHabits((prev) => {
      const index = prev.findIndex((h) => h.id === updatedHabit.id);
      if (index > -1) {
        // Edit existing
        const list = [...prev];
        list[index] = updatedHabit;
        return list;
      } else {
        // Create new
        return [...prev, updatedHabit];
      }
    });
    setEditingHabit(null);
    setIsAddModalOpen(false);
  };

  const handleDeleteHabit = (habitId) => {
    // Delete habit metadata
    setHabits((prev) => prev.filter((h) => h.id !== habitId));
    
    // Clean completions history for space efficiency
    setCompletions((prev) => {
      const updated = { ...prev };
      Object.keys(updated).forEach((date) => {
        if (updated[date]) {
          const dayData = { ...updated[date] };
          delete dayData[habitId];
          updated[date] = dayData;
        }
      });
      return updated;
    });

    setEditingHabit(null);
  };

  // Notes operations
  const handleSaveNote = (dateStr, content, mood) => {
    setNotes((prev) => ({
      ...prev,
      [dateStr]: { content, mood }
    }));
  };

  const handleDeleteNote = (dateStr) => {
    setNotes((prev) => {
      const updated = { ...prev };
      delete updated[dateStr];
      return updated;
    });
  };

  // Backup actions
  const handleExportData = () => {
    const backupData = {
      habits,
      completions,
      notes,
      settings: { theme, userName }
    };
    
    const jsonString = `data:text/json;charset=utf-8,${encodeURIComponent(
      JSON.stringify(backupData, null, 2)
    )}`;
    
    const downloadAnchor = document.createElement("a");
    downloadAnchor.setAttribute("href", jsonString);
    downloadAnchor.setAttribute("download", `auratrack_backup_${getLocalDateString()}.json`);
    document.body.appendChild(downloadAnchor);
    downloadAnchor.click();
    downloadAnchor.remove();
  };

  const handleImportData = async (importedJson) => {
    if (importedJson.habits && Array.isArray(importedJson.habits)) {
      setHabits(importedJson.habits);
      setCompletions(importedJson.completions || {});
      setNotes(importedJson.notes || {});
      if (importedJson.settings) {
        setTheme(importedJson.settings.theme || "pastel");
        setUserName(importedJson.settings.userName || "Friend");
      }
      return true;
    }
    return false;
  };

  const handleResetAllData = () => {
    // Remove authentication keys and storage
    Object.keys(localStorage).forEach(key => {
      if (key.startsWith("auratrack_")) {
        localStorage.removeItem(key);
      }
    });
    handleLock(); // Logout and reset layout states
    alert("Application databases fully cleared.");
  };

  // View Routing rendering helper
  const renderView = () => {
    switch (activeView) {
      case "dashboard":
        return (
          <Dashboard
            habits={habits}
            completions={completions}
            onToggleHabit={handleToggleHabit}
            onOpenAddHabit={() => setIsAddModalOpen(true)}
            userName={userName}
          />
        );
      case "grid":
        return (
          <GridTracker
            habits={habits}
            completions={completions}
            onToggleHabit={handleToggleHabit}
            onEditHabit={(habit) => setEditingHabit(habit)}
          />
        );
      case "analytics":
        return <Analytics habits={habits} completions={completions} />;
      case "diary":
        return (
          <Journal
            notes={notes}
            onSaveNote={handleSaveNote}
            onDeleteNote={handleDeleteNote}
          />
        );
      case "settings":
        return (
          <Settings
            userName={userName}
            onUpdateUserName={setUserName}
            onExportData={handleExportData}
            onImportData={handleImportData}
            onResetAllData={handleResetAllData}
          />
        );
      default:
        return <div>View not found.</div>;
    }
  };

  // If locked, present secure master lockscreen
  if (initializing) {
    return (
      <div className="mt-10 text-center text-[var(--text-secondary)]">
        Loading...
      </div>
    );
  }

  if (!password) {
    return <LockScreen onUnlock={handleUnlock} />;
  }

  return (
    <div className="relative flex min-h-screen">
      {/* Decorative Orbs */}
      <div className="bg-orbs" aria-hidden>
        <div className="orb orb-1" />
        <div className="orb orb-2" />
        <div className="orb orb-3" />
      </div>

      {/* Mobile Top Header (Hamburger Menu) */}
      <header className="fixed top-0 right-0 left-0 z-[101] hidden h-[60px] items-center justify-between border-b border-[var(--border-color)] bg-[var(--bg-secondary)] px-5 max-lg:flex">
        <div className="text-lg font-bold text-[var(--text-primary)]">
          AuraTrack ✨
        </div>
        <button
          onClick={() => setIsSidebarOpen(!isSidebarOpen)}
          className="cursor-pointer border-none bg-transparent p-1 text-[var(--text-primary)]"
          aria-label="Toggle sidebar menu"
        >
          {isSidebarOpen ? <X size={24} /> : <Menu size={24} />}
        </button>
      </header>

      {/* Sidebar Navigation */}
      <Sidebar
        activeView={activeView}
        onViewChange={(viewId) => {
          setActiveView(viewId);
          setIsSidebarOpen(false);
        }}
        theme={theme}
        onThemeChange={setTheme}
        onLock={handleLock}
        isOpen={isSidebarOpen}
      />

      {/* Responsive layout backdrop overlay */}
      {isSidebarOpen && (
        <div
          onClick={() => setIsSidebarOpen(false)}
          className="fixed top-[60px] left-0 z-[99] h-[calc(100vh-60px)] w-full bg-[var(--overlay-bg)] backdrop-blur-[2px] max-lg:block lg:hidden"
        />
      )}

      {/* Active Content view */}
      <div className="flex flex-1 flex-col">
        {renderView()}
      </div>

      {/* Add Habit Dialog */}
      {isAddModalOpen && (
        <HabitModal
          onClose={() => setIsAddModalOpen(false)}
          onSave={handleSaveHabit}
        />
      )}

      {/* Edit Habit Dialog */}
      {editingHabit && (
        <HabitModal
          habit={editingHabit}
          onClose={() => setEditingHabit(null)}
          onSave={handleSaveHabit}
          onDelete={handleDeleteHabit}
        />
      )}
    </div>
  );
}
