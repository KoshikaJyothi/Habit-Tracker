import React, { useState, useEffect } from "react";
import { Download, Upload, Trash2, User, ShieldAlert } from "lucide-react";
import { useVaultStore } from "../stores/vaultStore";
import { cn } from "../utils/cn";

const mainContentClass =
  "mx-auto flex h-screen w-full max-w-[1400px] flex-1 flex-col gap-8 overflow-y-auto p-10 transition-[padding] duration-300 max-lg:mt-[60px] max-lg:h-[calc(100vh-60px)] max-lg:p-6";

const inputClass =
  "w-full rounded-[var(--radius-sm)] border border-[var(--border-color)] bg-[var(--bg-secondary)] px-4 py-3.5 text-[15px] text-[var(--text-primary)] outline-none transition-[border-color,box-shadow] duration-200 focus:border-[var(--accent-primary)] focus:shadow-[0_0_0_3px_var(--accent-secondary)]";

const btnPrimary =
  "flex cursor-pointer items-center justify-center gap-2 rounded-[var(--radius-sm)] border-none bg-[var(--accent-primary)] px-6 py-2.5 text-[15px] font-semibold text-white transition-all duration-200 hover:brightness-105 hover:shadow-[var(--shadow-glow)]";

const btnSecondary =
  "flex cursor-pointer items-center justify-center gap-2 rounded-[var(--radius-sm)] border border-[var(--border-color)] bg-transparent px-6 py-3 text-[15px] font-semibold text-[var(--text-primary)] transition-all duration-200 hover:bg-[var(--bg-secondary)]";

export default function Settings() {
  const userName = useVaultStore((s) => s.userName);
  const setUserName = useVaultStore((s) => s.setUserName);
  const exportData = useVaultStore((s) => s.exportData);
  const importData = useVaultStore((s) => s.importData);
  const resetAllData = useVaultStore((s) => s.resetAllData);

  const [nameInput, setNameInput] = useState(userName);
  const [importError, setImportError] = useState("");
  const [importSuccess, setImportSuccess] = useState(false);

  useEffect(() => {
    setNameInput(userName);
  }, [userName]);

  const handleSaveName = (e) => {
    e.preventDefault();
    if (nameInput.trim()) {
      setUserName(nameInput.trim());
      alert("Profile name updated successfully!");
    }
  };

  const handleFileImport = (e) => {
    setImportError("");
    setImportSuccess(false);
    const file = e.target.files[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = async (event) => {
      try {
        const json = JSON.parse(event.target.result);
        const success = await importData(json);
        if (success) {
          setImportSuccess(true);
        } else {
          setImportError("Invalid backup file structure.");
        }
      } catch {
        setImportError("Failed to parse JSON file.");
      }
    };
    reader.readAsText(file);
  };

  const handleReset = async () => {
    if (
      window.confirm(
        "⚠️ WARNING: This will permanently delete all of your habits, completion logs, and private journal notes. This action cannot be undone.\n\nType 'DELETE ALL' to confirm."
      )
    ) {
      const confirmation = window.prompt("Type 'DELETE ALL' to execute reset:");
      if (confirmation === "DELETE ALL") {
        try {
          await resetAllData();
          alert("Vault reset to defaults. Your account is still active.");
        } catch (err) {
          alert(err.message || "Failed to reset vault.");
        }
      } else {
        alert("Reset cancelled.");
      }
    }
  };

  return (
    <div className={cn(mainContentClass, "animate-slide")}>
      <header>
        <h1 className="title-display mb-1.5 text-[36px]">Vault Settings</h1>
        <p className="text-sm text-[var(--text-secondary)]">
          Manage your profile and back up your vault stored in the database.
        </p>
      </header>

      <section className="glass-panel p-8">
        <h2 className="mb-5 flex items-center gap-2.5 text-lg">
          <User size={20} className="text-[var(--accent-primary)]" />
          Profile Customization
        </h2>
        <form onSubmit={handleSaveName} className="flex max-w-[480px] gap-3">
          <div className="flex-1">
            <input
              type="text"
              className={inputClass}
              value={nameInput}
              onChange={(e) => setNameInput(e.target.value)}
              placeholder="Your name"
              aria-label="Your profile name"
            />
          </div>
          <button type="submit" className={cn(btnPrimary, "w-auto shrink-0")}>
            Save Name
          </button>
        </form>
      </section>

      <section className="glass-panel p-8">
        <h2 className="mb-5 flex items-center gap-2.5 text-lg">
          <Download size={20} className="text-[var(--habit-mint)]" />
          Backup & Data Recovery
        </h2>
        <p className="mb-6 text-sm leading-relaxed text-[var(--text-secondary)]">
          Your habits, completions, and diary entries are stored in MongoDB and synced when you are signed in.
          Export a backup file for safekeeping, or import one to restore data to your account.
        </p>

        <div className="flex flex-wrap gap-4">
          <button onClick={exportData} className={cn(btnSecondary, "w-auto")}>
            <Download size={18} /> Export Backup (JSON)
          </button>

          <label className={cn(btnSecondary, "w-auto cursor-pointer")}>
            <Upload size={18} /> Import Data Backup
            <input
              type="file"
              accept=".json"
              onChange={handleFileImport}
              className="hidden"
            />
          </label>
        </div>

        {importError && (
          <div className="mt-4 text-sm font-medium text-[var(--habit-coral)]">
            ❌ {importError}
          </div>
        )}

        {importSuccess && (
          <div className="mt-4 text-sm font-medium text-[var(--habit-mint)]">
            🎉 Backup imported successfully! Your dashboard is up to date.
          </div>
        )}
      </section>

      <section className="glass-panel border-[rgba(251,113,133,0.2)] p-8">
        <h2 className="mb-4 flex items-center gap-2.5 text-lg text-[var(--habit-coral)]">
          <ShieldAlert size={20} />
          Danger Zone
        </h2>
        <p className="mb-5 text-[13px] leading-relaxed text-[var(--text-secondary)]">
          Permanently reset your vault in the database to default habits. All tracking data will be lost.
        </p>
        <button
          onClick={handleReset}
          className={cn(btnSecondary, "w-auto border-[rgba(251,113,133,0.2)] px-5 py-2.5 text-[var(--habit-coral)]")}
        >
          <Trash2 size={18} /> Reset Database Vault
        </button>
      </section>
    </div>
  );
}
