import { Router } from "express";
import { User } from "../models/User.js";
import { Vault } from "../models/Vault.js";
import jwt from "jsonwebtoken";
import { signToken, requireAuth, attachUser, getTokenFromRequest } from "../middleware/auth.js";
import { getDefaultVault } from "../utils/defaults.js";

const router = Router();

const COOKIE_OPTS = {
  httpOnly: true,
  secure: process.env.NODE_ENV === "production",
  sameSite: "lax",
  maxAge: 7 * 24 * 60 * 60 * 1000,
  path: "/",
};

function setAuthCookie(res, token) {
  res.cookie("token", token, COOKIE_OPTS);
}

function formatUser(user) {
  return {
    id: user._id.toString(),
    username: user.username,
    displayName: user.displayName,
  };
}

router.post("/register", async (req, res, next) => {
  try {
    const username = String(req.body.username || "").trim().toLowerCase();
    const password = String(req.body.password || "");

    if (username.length < 3) {
      return res.status(400).json({ error: "Username must be at least 3 characters." });
    }
    if (!/^[a-z0-9_-]+$/.test(username)) {
      return res.status(400).json({ error: "Username can only contain letters, numbers, hyphens, and underscores." });
    }
    if (password.length < 6) {
      return res.status(400).json({ error: "Password must be at least 6 characters." });
    }

    const existing = await User.findOne({ username });
    if (existing) {
      return res.status(409).json({ error: "Username is already taken." });
    }

    const displayName =
      username.charAt(0).toUpperCase() + username.slice(1);

    const passwordHash = await User.hashPassword(password);
    const user = await User.create({ username, passwordHash, displayName });

    const defaultVault = getDefaultVault(displayName);
    await Vault.create({
      userId: user._id,
      habits: defaultVault.habits,
      completions: defaultVault.completions,
      notes: defaultVault.notes,
      settings: defaultVault.settings,
    });

    const token = signToken(user);
    setAuthCookie(res, token);
    res.status(201).json({ user: formatUser(user), token });
  } catch (err) {
    next(err);
  }
});

router.post("/login", async (req, res, next) => {
  try {
    const username = String(req.body.username || "").trim().toLowerCase();
    const password = String(req.body.password || "");

    const user = await User.findOne({ username });
    if (!user) {
      return res.status(401).json({ error: "Account not found. Please register first." });
    }

    const valid = await user.comparePassword(password);
    if (!valid) {
      return res.status(401).json({ error: "Incorrect password." });
    }

    let vault = await Vault.findOne({ userId: user._id });
    if (!vault) {
      const defaultVault = getDefaultVault(user.displayName);
      vault = await Vault.create({
        userId: user._id,
        ...defaultVault,
      });
    }

    const token = signToken(user);
    setAuthCookie(res, token);
    res.json({ user: formatUser(user), token });
  } catch (err) {
    next(err);
  }
});

router.get("/session", async (req, res) => {
  const token = getTokenFromRequest(req);
  if (!token) {
    return res.json({ user: null });
  }
  try {
    const payload = jwt.verify(token, process.env.JWT_SECRET);
    const user = await User.findById(payload.userId);
    if (!user) {
      return res.json({ user: null });
    }
    res.json({ user: formatUser(user), token });
  } catch {
    res.json({ user: null });
  }
});

router.get("/me", requireAuth, attachUser, (req, res) => {
  res.json({ user: formatUser(req.user) });
});

router.post("/logout", (_req, res) => {
  res.clearCookie("token", COOKIE_OPTS);
  res.json({ ok: true });
});

export default router;
