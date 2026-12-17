# Global + Mainland China Deployment & Cutover Guide (`xing-lab.org`)

This static site exports 100% zero-runtime-JS HTML pages (`out/`, ~7.4 MB total) with inline CSS, preloaded self-hosted fonts, AVIF/WebP image variants, Speculation Rules, and an offline-resilient Service Worker (`public/sw.js`).

Because `.org` domains cannot obtain Mainland China MIIT ICP filing, domestic Mainland CDN nodes are unavailable. To deliver fast, reliable access across **Fudan University (CERNET), Shanghai, Mainland China ISPs (Telecom / Unicom / Mobile), and overseas (US / Europe / Asia-Pacific)**, deploy the same static `out/` build across **Tencent Cloud EdgeOne Pages (Global, excluding Chinese Mainland)** and **Cloudflare Pages**, while keeping **GitHub Pages** continuously synced as a warm fallback.

---

## Architecture Overview

| Visitor Region | Primary Edge | Why |
| --- | --- | --- |
| **Mainland China (CERNET / Telecom / Unicom / Mobile)** | **Tencent EdgeOne Pages** (`Global excluding Mainland` — no ICP required) | Serves from Hong Kong / Singapore / Tokyo / Seoul edge nodes with China-optimized BGP peering, HTTP/3 (QUIC), Brotli, and `edgeone.json` 1-year immutable asset caching. |
| **Overseas (US, Europe, Japan, Singapore, etc.)** | **Cloudflare Pages** | 330+ global Anycast PoPs, HTTP/3 (QUIC), Brotli, 0-RTT, Early Hints, and `public/_headers` 1-year immutable asset caching. |
| **Warm Fallback (Automatic)** | **GitHub Pages** | Continuously deployed on every push to `main` via `.github/workflows/pages.yml`. |

> **Simpler single-edge alternative:** If you prefer not to manage split DNS, pointing `xing-lab.org` to **Tencent EdgeOne Pages (Global)** alone already gives strong China + global performance without ICP. Alternatively, pointing to **Cloudflare Pages** alone requires zero new accounts (your DNS is already on Cloudflare) and is >2× faster than GitHub Pages IPv4 from Fudan, though off-campus China Telecom/Unicom free-tier traffic may occasionally route via US West.

---

## Step 1: Set Up Cloudflare Pages (Global Edge)

1. Log in to the **Cloudflare Dashboard** (where `xing-lab.org` DNS already lives) → **Workers & Pages** → **Create** → **Pages** → **Direct Upload** (or create an empty project named `xinglab-website`).
2. Create an API Token (**My Profile → API Tokens → Create Token → Custom Token**) with permission:
   - `Account` → `Cloudflare Pages` → `Edit`
3. In GitHub repository **Settings → Secrets and variables → Actions**:
   - Add Secret `CLOUDFLARE_API_TOKEN` = the token above
   - Add Secret `CLOUDFLARE_ACCOUNT_ID` = your Cloudflare Account ID
   - *(Optional)* Add Variable `CLOUDFLARE_PAGES_PROJECT` if you chose a name other than `xinglab-website`
4. Push to `main` (or trigger **Deploy Static Site** manually in GitHub Actions). GitHub Actions will automatically deploy `out/` (including `public/_headers`) to **both** Cloudflare Pages and GitHub Pages.
5. In Cloudflare Pages → **xinglab-website → Custom domains**:
   - Add `xing-lab.org` and `www.xing-lab.org` (if using single-CDN Cloudflare mode, Cloudflare automatically creates the CNAME and TLS certificate; if using GeoDNS split mode below, validate TLS via **DNS TXT**).

---

## Step 2: Set Up Tencent Cloud EdgeOne Pages (China-Optimized + Global, No ICP)

1. Log in to **Tencent Cloud EdgeOne** (international `edgeone.ai` or Tencent Cloud console) → **Pages** → **Create Project** → **Connect GitHub Repository** (`xinglab-omics/xinglab-omics.github.io`).
2. Configure build settings:
   - **Production branch:** `main`
   - **Build command:** `npm run build`
   - **Output directory:** `out`
   - **Node.js version:** `22`
   - **Acceleration region:** **Global (excluding Chinese Mainland)** *(no ICP required)*
3. EdgeOne Pages automatically reads [edgeone.json](edgeone.json) at the repo root for `Cache-Control` (`immutable` on `/_next/static/*` and `/image-variants/*`, `no-cache` on `/sw.js`, `max-age=300, stale-while-revalidate=86400` on HTML) and security headers.
4. Bind custom domains `xing-lab.org` and `www.xing-lab.org` in EdgeOne Pages.
   - Enable **HTTP/3 (QUIC)**, **Brotli**, and **Force HTTPS** in EdgeOne settings.
   - Verify domain ownership via **DNS TXT** so TLS certificates issue cleanly regardless of which CDN serves global traffic.

---

## Step 3: DNS Cutover Options

### Option A — Gold-Standard Split Routing (GeoDNS: China → EdgeOne, Overseas → Cloudflare)

Cloudflare Free DNS does not offer China-vs-Overseas split lines; to split by visitor geography for free:

1. Move `xing-lab.org` authoritative nameservers from Cloudflare to a free GeoDNS provider that supports **Mainland China / Overseas** lines and **apex CNAME flattening** (e.g., **DNSPod / Tencent Cloud DNS**, **Alibaba Cloud DNS**, or **Huawei Cloud DNS**).
2. Before switching NS, copy all existing DNS records (MX, TXT, SPF/DKIM, etc.) so email is unaffected.
3. Configure split records for `@` (`xing-lab.org`) and `www`:
   - **Line = 境内 (Mainland China):** `CNAME` → your EdgeOne Pages domain
   - **Line = 境外 / 默认 (Overseas / Default):** `CNAME` → `xinglab-website.pages.dev`
4. Keep SSL/TLS validation on both Cloudflare Pages and EdgeOne Pages set to **DNS TXT** (or upload the same free Origin/Let's Encrypt cert on both) so certificate renewals never collide.

### Option B — Single-CDN via EdgeOne Pages (Keep Cloudflare DNS or EdgeOne DNS)

1. Keep DNS on Cloudflare (or move to EdgeOne DNS).
2. Point `@` (`xing-lab.org`) and `www` as **DNS-only** (gray cloud) `CNAME` records to your EdgeOne Pages domain.
3. Keep Cloudflare Pages & GitHub Pages updated on every push so you can fail over in 60 seconds via DNS if ever needed.

### Option C — Single-CDN via Cloudflare Pages (Fastest 2-Minute Setup, Zero New Accounts)

1. Delete the old GitHub Pages `A` (`185.199.108-111.153`) and `AAAA` (`2606:50c0:8000-8003::153`) records in Cloudflare DNS.
2. Add `xing-lab.org` and `www.xing-lab.org` under Cloudflare Pages → **Custom domains** (Cloudflare creates proxied CNAMEs automatically).
3. In Cloudflare Dashboard → **Speed → Optimization**: enable **HTTP/3 (with QUIC)**, **0-RTT**, **Brotli**, and **Early Hints**.

---

## Step 4: Post-Cutover Verification

Run from Fudan campus / Shanghai and overseas:

```bash
# Check compression (expect br), cache headers, and HTTP version
curl -sSI -H "Accept-Encoding: br, gzip" https://xing-lab.org/

# Check 1-year immutable caching on content-hashed assets
curl -sSI https://xing-lab.org/image-variants/branding/xing-lab-mark-*.svg

# Check Service Worker never gets stale-cached
curl -sSI https://xing-lab.org/sw.js
```

Recommended multi-region probes:
- **Mainland China (CERNET / Telecom / Unicom / Mobile):** [ITDOG HTTP Ping](https://www.itdog.cn/http/) or [Boce](https://www.boce.com/)
- **Global (US / EU / Asia / Core Web Vitals):** [PageSpeed Insights](https://pagespeed.web.dev/) and [WebPageTest](https://www.webpagetest.org/)
