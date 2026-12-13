// POST /api/admin/login  { password }  →  { token }
import { checkPassword, makeToken, SESSION_HOURS } from "../../../lib/admin-auth.js";
import { json } from "../../../lib/order.js";

export async function onRequestPost({ request, env }) {
  if (!env.ADMIN_PASSWORD) return json({ error: "Admin password is not set. Add ADMIN_PASSWORD in Cloudflare settings." }, 503);
  const { password } = await request.json().catch(() => ({}));
  if (!(await checkPassword(env, password))) {
    await new Promise((r) => setTimeout(r, 800)); // slow down guessing
    return json({ error: "Wrong password." }, 401);
  }
  return json({ token: await makeToken(env), hours: SESSION_HOURS });
}
