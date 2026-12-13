// Tiny signed-token login for the admin page (Web Crypto, no packages).
import { hmacHex, safeEqual } from "./order.js";

const b64url = (s) => btoa(s).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
const unb64url = (s) => atob(s.replace(/-/g, "+").replace(/_/g, "/"));
const secretOf = (env) => `${env.ADMIN_SECRET || env.ADMIN_PASSWORD}|oclay-admin-v1`;

export const SESSION_HOURS = 12;

export async function makeToken(env, now = Date.now()) {
  const payload = b64url(JSON.stringify({ exp: now + SESSION_HOURS * 3600e3 }));
  return `${payload}.${await hmacHex(secretOf(env), payload)}`;
}

export async function verifyToken(env, token, now = Date.now()) {
  if (!env.ADMIN_PASSWORD || typeof token !== "string") return false;
  const [payload, sig] = token.split(".");
  if (!payload || !sig) return false;
  if (!safeEqual(await hmacHex(secretOf(env), payload), sig)) return false;
  try { return JSON.parse(unb64url(payload)).exp > now; } catch { return false; }
}

export async function checkPassword(env, password) {
  if (!env.ADMIN_PASSWORD) return false;
  // compare hashes so length differences do not leak
  const [a, b] = await Promise.all([hmacHex("pw", String(password ?? "")), hmacHex("pw", env.ADMIN_PASSWORD)]);
  return safeEqual(a, b);
}

export async function requireAdmin(request, env) {
  const h = request.headers.get("authorization") || "";
  return verifyToken(env, h.startsWith("Bearer ") ? h.slice(7) : "");
}
