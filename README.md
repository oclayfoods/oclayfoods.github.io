# OCLAY Foods website (Next.js)

Swamy, idi OCLAY website: **Next.js 15 + React 19 + Tailwind CSS 4 + Motion**. Payments **Cashfree** tho, prices kosam **admin page** undi.

> ⚠️ **Live Server tho open cheyaku.** Live Server lo "listing directory" matrame vastundi. **`START-WEBSITE.bat`** double-click cheyi.

---

## 1. Computer lo open cheyadam (double-click)

**Okkasari matrame:** https://nodejs.org nundi **Node.js LTS** install cheyi.

| Emi chudali | Double-click | Browser lo |
|---|---|---|
| **Full website + Admin** (prices, banners, recipes, photo/video upload, payments) | **`START-WEBSITE.bat`** | http://localhost:8788 · http://localhost:8788/admin/ |
| Code lo design marchetappudu (fast, admin undadu) | `DESIGN-MODE.bat` | http://localhost:3000 |

- Modati sari packages install avutayi (1–3 min, internet kavali). Prathi sari ~1 min build avutundi.
- Admin password computer lo: **`oclay@123`** (`.dev.vars` file lo marchochu).
- Black window open lo unchu. Close chesthe website aagipotundi.
- Computer lo upload chesina photos/videos **aa computer lo matrame** untayi (`.wrangler` folder). Live site lo malli upload cheyali.
- Mobile view: browser lo **F12** → **Ctrl + Shift + M**.

## 2. Payments — Cashfree

### Customer ki 2 vidhaalu
1. **Shop checkout:** cart → checkout → **Cashfree secure page** (UPI, card, netbanking, wallets) → website ki tirigi vasthe **"Your order is placed"**.
2. **Direct payment link — `oclay.co.in/pay/`:** WhatsApp / phone orders kosam. Customer amount, name, mobile enter chesi pay chestaru.
   - Fixed amount link: `oclay.co.in/pay/?amount=560&note=2 chilli 200g` — customer amount marchalenu.
   - Admin page lo **"Share a payment link"** box: amount type cheste link ready, **Copy** leda **Send on WhatsApp**.

Payment ayyaka customer `/order-status/` page chustaru (paid / not completed / try again).
Order details (name, phone, address, items) **Cashfree Dashboard → Transactions / Orders** lo *order tags* ga untayi.

### Cashfree keys
Cashfree Dashboard → **Developers → API Keys**:
- **Test (Sandbox) keys** mundu → `CASHFREE_ENV=sandbox`
- Anni test ayyaka **Production keys** → `CASHFREE_ENV=production`

Live ki mundu: Cashfree Dashboard → **Developers → Whitelisting** lo **oclay.co.in** add cheyi (Cashfree checkout ki domain whitelist kavali).

---

## 3. Admin page — `/admin/` (owner controls)

Live: **https://oclay.co.in/admin/** (phone lo kuda) · Computer: `START-WEBSITE.bat` → http://localhost:8788/admin/

| Tab | Emi cheyochu |
|---|---|
| **Prices & stock** | Prathi pack price, MRP (strike-through % off), stock on/off · delivery charge · WhatsApp **payment link** create |
| **Banners & sections** | Home page prathi section **on/off** · **Big banner**: photos / GIF / **videos**, okati kanna ekkuva aithe slider, phone version, click link, prathi banner on/off, order marchadam · **Top red strip** messages · **Product photos** marchadam |
| **Recipes** | Kotha recipe add / edit / delete / hide / order · photo · **video** (upload leda YouTube link) · **button link** (Instagram reel, YouTube…) · products used, ingredients, steps |
| **Photos & videos** | **"From the farm to your kitchen"** steps: entha steps kavalante antha (1–12), title / text / colour, prathi step ki photo, GIF, video leda chala (slideshow) · **About, Distributors page photos** · prathi product page **gallery** (chala photos + videos) and **"how it is made"** photo. Okati pedithe adi okkate, rendu paina pedithe slideshow. "Go back to the built-in photo" tho paatadi. |
| **Media library** | Photos (JPG, PNG, WebP, GIF) and videos (MP4, WebM, MOV) upload — max 95 MB each, drag & drop · preview · link copy · delete |

- Marchi **Save** nokkagane website lo 1 minute lo vastundi.
- Kotha recipes `oclay.co.in/recipe/?r=<web-address>` lo open avutayi.
- Videos banner lo sound lekunda (muted) auto-play avutayi — mobile browsers ade allow chestayi.
- Big videos ki tip: 1080p, 30–60 seconds, 20 MB kanna takkuva unte fast ga load avutundi.
- Prathi save history 90 days Cloudflare KV lo untundi.

## 4. Emi ekkada marchali (code)

| Marchalsindi | File |
|---|---|
| Default prices, **kotha pack sizes / products**, product text | `data/products.js` |
| Built-in recipes (admin lo edit cheyochu) | `data/recipes.js` |
| Phone, email, address, social links | `lib/site.js` |
| Colours, fonts | `app/globals.css` (`@theme`) |
| Home page sections order | `app/page.js` |
| Hero slider | `components/home/HeroSlider.jsx` (`SLIDES`) |
| Images | `public/images/` |
| Lab report PDFs | `public/lab-reports/` |

---

## 5. Live cheyadam (Cloudflare Pages, free)

1. Ee folder ni GitHub repo ki push cheyi (`node_modules`, `.next`, `out`, `.dev.vars` push avvavu).
2. https://dash.cloudflare.com → **Workers & Pages → Create → Pages → Connect to Git** → repo.
3. Build settings: Framework **Next.js (Static HTML Export)** · Build command **`npm run build`** · Output **`out`** · Variable `NODE_VERSION` = `22`
4. **Storage & Databases → KV → Create**: `oclay-pricing` (and optional `oclay-orders`).
   **Storage & Databases → R2 → Create bucket**: `oclay-media` (photos/videos kosam; 10 GB varaku free).
5. Pages project → **Settings → Bindings → Add**:
   - KV namespace: `PRICING` → oclay-pricing (prices + banners + recipes)
   - R2 bucket: **`MEDIA`** → oclay-media (uploads)
   - (optional) KV namespace: `ORDERS` → oclay-orders
6. **Settings → Variables and Secrets** (type Secret):
   - `ADMIN_PASSWORD` — **strong password pettu** (computer lo unna oclay@123 kaadu)
   - `CASHFREE_APP_ID`, `CASHFREE_SECRET_KEY`
   - `CASHFREE_ENV` = `sandbox` (test) → tarvata `production`
7. **Deployments → Retry deployment**. Check `https://<project>.pages.dev/api/health` → `"payments": true, "priceStorage": true, "adminPassword": true, "mediaStorage": true`
8. **Custom domains → oclay.co.in**.
9. Cashfree Dashboard → **Developers → Webhooks → Add**: URL `https://oclay.co.in/api/cashfree-webhook` (payment success / failed events). Customer browser close chesina payment record avutundi.
10. Cashfree **Whitelisting** lo oclay.co.in add cheyi. Test order chesi, tarvata production keys pettu.

---

## 6. Paata links pani chestayi

- Packs meeda QR codes: `/qr/chilli/`, `/qr/turmeric/`, `/qr/coriander/` + feedback QR links — same.
- `/products pages/chilli-powder.html`, `/distribution.html`, `/feedback.html`, `/lab-test.html` → kotha pages ki redirect.

## Tests

`npm test` — payments (Cashfree), admin login, prices, stock, banners/recipes content, uploads: 27 tests.

## Folder structure

```
START-WEBSITE.bat          double-click: full website + admin (localhost:8788)
DESIGN-MODE.bat            double-click: fast design editing (localhost:3000)
app/            pages (prathi folder = okka URL)
components/     design parts
data/           products.js (default prices), recipes.js
lib/            helpers, order + Cashfree + pricing logic
functions/       server: payments, prices, content, media uploads (/api/...), /media/ files
public/         images, lab reports, QR codes, old-link redirects
tests/          automated tests
```
