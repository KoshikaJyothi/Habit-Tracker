import React, { useState } from "react";
import { Lock, Unlock, Eye, EyeOff, ShieldCheck, User } from "lucide-react";
import { verifyPassword, hashPasswordForVerification } from "../utils/crypto";
import { cn } from "../utils/cn";

export default function LockScreen({ onUnlock }) {
  const [isSignUp, setIsSignUp] = useState(false);
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState("");
  const [isLoading, setIsLoading] = useState(false);

  const getCleanUsername = (name) => name.trim().toLowerCase();

  const handleLogin = async (e) => {
    e.preventDefault();
    if (!username.trim() || !password) return;

    setError("");
    setIsLoading(true);

    try {
      const cleanUser = getCleanUsername(username);
      const usersStr = localStorage.getItem("auratrack_users") || "{}";
      const users = JSON.parse(usersStr);

      let userRecord = users[cleanUser];

      const oldHash = localStorage.getItem("auratrack_auth_hash");
      if (!userRecord && oldHash) {
        const isOldPasswordCorrect = await verifyPassword(password, oldHash);
        if (isOldPasswordCorrect) {
          const oldVault = localStorage.getItem("auratrack_vault") || "";
          const newRecord = {
            authHash: oldHash,
            encryptedVault: oldVault
          };
          users[cleanUser] = newRecord;
          localStorage.setItem("auratrack_users", JSON.stringify(users));
          localStorage.removeItem("auratrack_auth_hash");
          localStorage.removeItem("auratrack_vault");
          userRecord = newRecord;
        }
      }

      if (!userRecord) {
        setError("Account not found. Please register a new account or check spelling.");
        setIsLoading(false);
        return;
      }

      const isValid = await verifyPassword(password, userRecord.authHash);

      if (isValid) {
        onUnlock(cleanUser, password);
      } else {
        setError("Incorrect password for this user. Please try again.");
      }
    } catch (err) {
      console.error(err);
      setError("Decryption failed. Storage may be corrupted.");
    } finally {
      setIsLoading(false);
    }
  };

  const handleRegister = async (e) => {
    e.preventDefault();
    if (!username.trim() || !password || !confirmPassword) return;

    const cleanUser = getCleanUsername(username);

    if (cleanUser.length < 3) {
      setError("Username must be at least 3 characters long.");
      return;
    }

    if (!/^[a-zA-Z0-9_-]+$/.test(cleanUser)) {
      setError("Username can only contain letters, numbers, hyphens, and underscores.");
      return;
    }

    if (password.length < 6) {
      setError("Password must be at least 6 characters long.");
      return;
    }

    if (password !== confirmPassword) {
      setError("Passwords do not match.");
      return;
    }

    setError("");
    setIsLoading(true);

    try {
      const usersStr = localStorage.getItem("auratrack_users") || "{}";
      const users = JSON.parse(usersStr);

      if (users[cleanUser]) {
        setError("Username is already taken. Please choose another one.");
        setIsLoading(false);
        return;
      }

      const authHash = await hashPasswordForVerification(password);
      users[cleanUser] = {
        authHash,
        encryptedVault: ""
      };
      localStorage.setItem("auratrack_users", JSON.stringify(users));
      onUnlock(cleanUser, password);
    } catch (err) {
      console.error(err);
      setError("Failed to create account securely.");
    } finally {
      setIsLoading(false);
    }
  };

  const inputClass =
    "w-full rounded-[var(--radius-sm)] border border-[var(--border-color)] bg-[var(--bg-secondary)] px-4 py-3.5 text-[15px] text-[var(--text-primary)] outline-none transition-[border-color,box-shadow] duration-200 focus:border-[var(--accent-primary)] focus:shadow-[0_0_0_3px_var(--accent-secondary)]";

  return (
    <div className="relative flex min-h-screen items-center justify-center overflow-hidden bg-[var(--bg-primary)] p-6">
      <div className="bg-orbs" aria-hidden>
        <div className="orb orb-1" />
        <div className="orb orb-2" />
        <div className="orb orb-3" />
      </div>

      <div className="glass-panel animate-pop flex w-full max-w-[440px] flex-col gap-7 px-10 py-12 text-center">
        <div className="mx-auto flex h-20 w-20 items-center justify-center rounded-full bg-[var(--accent-secondary)] text-[28px] text-[var(--accent-primary)]">
          {isLoading ? (
            <Unlock className="animate-pulse" />
          ) : isSignUp ? (
            <ShieldCheck />
          ) : (
            <Lock />
          )}
        </div>

        <div className="flex flex-col gap-2">
          <h2 className="title-display text-[28px]">
            {isSignUp ? "Create Account" : "AuraTrack Vault"}
          </h2>
          <p className="text-sm leading-relaxed text-[var(--text-secondary)]">
            {isSignUp
              ? "Create a username and password to secure your personal habit journal."
              : "Sign in to decrypt your habits, tracking history, and private diary."}
          </p>
        </div>

        {error && (
          <div className="animate-pop rounded-[var(--radius-sm)] border border-[var(--habit-coral)] bg-[var(--habit-bg-coral)] px-3 py-3 text-[13px] font-medium text-[var(--habit-coral)]">
            {error}
          </div>
        )}

        <form onSubmit={isSignUp ? handleRegister : handleLogin} className="flex flex-col gap-4">
          <div className="flex flex-col gap-2 text-left">
            <label className="text-[13px] font-medium text-[var(--text-secondary)]" htmlFor="username-input">
              Username
            </label>
            <div className="relative">
              <input
                id="username-input"
                type="text"
                className={cn(inputClass, "pl-10")}
                placeholder="e.g. koshika"
                value={username}
                onChange={(e) => setUsername(e.target.value)}
                disabled={isLoading}
                required
                autoFocus
              />
              <User
                size={18}
                className="absolute top-1/2 left-3.5 -translate-y-1/2 text-[var(--text-secondary)]"
              />
            </div>
          </div>

          <div className="flex flex-col gap-2 text-left">
            <label className="text-[13px] font-medium text-[var(--text-secondary)]" htmlFor="password-input">
              Password
            </label>
            <div className="relative">
              <input
                id="password-input"
                type={showPassword ? "text" : "password"}
                className={inputClass}
                placeholder="••••••••"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                disabled={isLoading}
                required
              />
              <button
                type="button"
                onClick={() => setShowPassword(!showPassword)}
                className="absolute top-1/2 right-4 -translate-y-1/2 cursor-pointer border-none bg-transparent text-[var(--text-secondary)]"
              >
                {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
              </button>
            </div>
          </div>

          {isSignUp && (
            <div className="flex flex-col gap-2 text-left">
              <label className="text-[13px] font-medium text-[var(--text-secondary)]" htmlFor="confirm-password-input">
                Confirm Password
              </label>
              <input
                id="confirm-password-input"
                type={showPassword ? "text" : "password"}
                className={inputClass}
                placeholder="Repeat password"
                value={confirmPassword}
                onChange={(e) => setConfirmPassword(e.target.value)}
                disabled={isLoading}
                required
              />
            </div>
          )}

          <button
            type="submit"
            className="mt-2 flex w-full cursor-pointer items-center justify-center gap-2 rounded-[var(--radius-sm)] border-none bg-[var(--accent-primary)] px-4 py-3.5 text-[15px] font-semibold text-white transition-all duration-200 hover:brightness-105 hover:shadow-[var(--shadow-glow)] disabled:opacity-60"
            disabled={isLoading}
          >
            {isLoading ? "Decrypting..." : isSignUp ? "Register Account" : "Sign In & Unlock"}
          </button>
        </form>

        <div className="mt-2 flex justify-center gap-1.5 text-sm">
          <span className="text-[var(--text-secondary)]">
            {isSignUp ? "Already have an account?" : "Need a new vault?"}
          </span>
          <button
            onClick={() => {
              setIsSignUp(!isSignUp);
              setError("");
              setPassword("");
              setConfirmPassword("");
            }}
            className="cursor-pointer border-none bg-transparent font-semibold text-[var(--accent-primary)]"
          >
            {isSignUp ? "Sign In" : "Register"}
          </button>
        </div>
      </div>
    </div>
  );
}
