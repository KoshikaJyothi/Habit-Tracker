import { Router } from "express";
import jwt from "jsonwebtoken";
import { User } from "../models/User.js";

import {
  signToken,
  requireAuth,
  attachUser,
  getTokenFromRequest,
} from "../middleware/auth.js";

const router = Router();

/* ================= COOKIE OPTIONS ================= */

const COOKIE_OPTS = {
  httpOnly: true,
  secure: process.env.NODE_ENV === "production",

  sameSite:
    process.env.NODE_ENV === "production"
      ? "none"
      : "lax",

  maxAge: 7 * 24 * 60 * 60 * 1000,

  path: "/",
};

/* ================= HELPERS ================= */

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

/* ================= REGISTER ================= */

router.post(
  "/register",
  async (req, res, next) => {
    try {
      const username = String(
        req.body.username || ""
      )
        .trim()
        .toLowerCase();

      const password = String(
        req.body.password || ""
      );

      if (username.length < 3) {
        return res.status(400).json({
          error:
            "Username must be at least 3 characters",
        });
      }

      if (password.length < 6) {
        return res.status(400).json({
          error:
            "Password must be at least 6 characters",
        });
      }

      const existing = await User.findOne({
        username,
      });

      if (existing) {
        return res.status(409).json({
          error: "Username already exists",
        });
      }

      const passwordHash =
        await User.hashPassword(password);

      await User.create({
        username,
        passwordHash,
        displayName: username,
      });

      /* IMPORTANT:
         DO NOT LOGIN AFTER REGISTER
      */

      return res.status(201).json({
        success: true,
        message:
          "Account created successfully",
      });
    } catch (err) {
      next(err);
    }
  }
);

/* ================= LOGIN ================= */

router.post("/login", async (req, res, next) => {
  try {
    const username = String(
      req.body.username || ""
    )
      .trim()
      .toLowerCase();

    const password = String(
      req.body.password || ""
    );

    const user = await User.findOne({
      username,
    });

    if (!user) {
      return res.status(401).json({
        error: "User not found",
      });
    }

    const valid =
      await user.comparePassword(password);

    if (!valid) {
      return res.status(401).json({
        error: "Invalid password",
      });
    }

    const token = signToken(user);

    setAuthCookie(res, token);

    return res.json({
      user: formatUser(user),
      token,
    });
  } catch (err) {
    next(err);
  }
});

/* ================= SESSION ================= */

router.get("/session", async (req, res) => {
  try {
    const token = getTokenFromRequest(req);

    if (!token) {
      return res.status(200).json({
        user: null,
        token: null,
      });
    }

    const payload = jwt.verify(
      token,
      process.env.JWT_SECRET
    );

    const user = await User.findById(
      payload.userId
    );

    if (!user) {
      return res.status(200).json({
        user: null,
        token: null,
      });
    }

    return res.status(200).json({
      user: formatUser(user),
      token,
    });
  } catch (err) {
    return res.status(200).json({
      user: null,
      token: null,
    });
  }
});

/* ================= CURRENT USER ================= */

router.get(
  "/me",
  requireAuth,
  attachUser,
  (req, res) => {
    return res.json({
      user: formatUser(req.user),
    });
  }
);

/* ================= LOGOUT ================= */

router.post("/logout", (req, res) => {
  res.clearCookie("token", {
    ...COOKIE_OPTS,
  });

  return res.json({
    ok: true,
  });
});

export default router;