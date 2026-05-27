const API_BASE = import.meta.env.VITE_API_URL || "/api";

let getAuthToken = () => null;

/** Called once from authStore so requests can send Bearer token (in-memory, not localStorage). */
export function bindAuthToken(getter) {
  getAuthToken = getter;
}

async function request(path, options = {}) {
  const headers = {
    "Content-Type": "application/json",
    ...options.headers,
  };

  const token = getAuthToken();
  if (token) {
    headers.Authorization = `Bearer ${token}`;
  }

  const res = await fetch(`${API_BASE}${path}`, {
    credentials: "include",
    ...options,
    headers,
  });

  const data = await res.json().catch(() => ({}));

  if (!res.ok) {
    const message = data.error || `Request failed (${res.status})`;
    throw new Error(message);
  }

  return data;
}

export const api = {
  register: (username, password) =>
    request("/auth/register", {
      method: "POST",
      body: JSON.stringify({ username, password }),
    }),

  login: (username, password) =>
    request("/auth/login", {
      method: "POST",
      body: JSON.stringify({ username, password }),
    }),

  logout: () =>
    request("/auth/logout", {
      method: "POST",
    }),

  /** Returns { user } or { user: null } — never 401 for missing session. */
  session: () => request("/auth/session"),

  me: () => request("/auth/me"),

  getData: () => request("/data"),

  saveData: (payload) =>
    request("/data", {
      method: "PUT",
      body: JSON.stringify(payload),
    }),

  resetData: () =>
    request("/data", {
      method: "DELETE",
    }),
};
