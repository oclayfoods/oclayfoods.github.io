// Removes files left over from older OCLAY website versions (when a new zip is extracted over an old folder).
// Runs automatically before `npm run dev` and `npm run preview`.
import { existsSync, rmSync } from "node:fs";

const OLD = [
  "app/order-success",            // replaced by app/order-status
  "app/feedback",                 // replaced by app/rate
  "app/thanks",                   // replaced by app/thank-you
  "functions/api/verify-payment.js",   // Razorpay (replaced by Cashfree)
  "functions/api/razorpay-webhook.js", // Razorpay (replaced by Cashfree)
  "wrangler.toml",                // settings now come from package.json / Cloudflare dashboard
  ".next",                        // old build cache
];

let removed = 0;
for (const p of OLD) {
  if (existsSync(p)) {
    rmSync(p, { recursive: true, force: true });
    console.log(`  cleaned old file: ${p}`);
    removed++;
  }
}
if (removed) console.log(`  ${removed} old item(s) removed.`);
