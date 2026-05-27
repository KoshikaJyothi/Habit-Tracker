import jwt from "jsonwebtoken";
import { User } from "../models/User.js";

export function getTokenFromRequest(req) {
  const header = req.headers.authorization;
  if (header?.startsWith("Bearer ")) {
    return header.slice(7);
  }
  if (req.cookies?.token) {
    return req.cookies.token;
  }
  return null;
}

export function requireAuth(req, res, next) {
  const token = getTokenFromRequest(req);
  if (!token) {
    return res.status(401).json({ error: "Authentication required." });
  }
  try {
    const payload = jwt.verify(token, process.env.JWT_SECRET);
    req.userId = payload.userId;
    req.username = payload.username;
    next();
  } catch {
    return res.status(401).json({ error: "Invalid or expired session." });
  }
}

export function signToken(user) {
  return jwt.sign(
    { userId: user._id.toString(), username: user.username },
    process.env.JWT_SECRET,
    { expiresIn: "7d" }
  );
}

export async function attachUser(req, res, next) {
  try {
    req.user = await User.findById(req.userId);
    if (!req.user) {
      return res.status(401).json({ error: "User not found." });
    }
    next();
  } catch (err) {
    next(err);
  }
}
