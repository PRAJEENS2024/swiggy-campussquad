# Swiggy CampusSquad

> **Food for Thought 2.0** — Hyperlocal Hostel Pool-Drop & AI Squad Dineout Concierge powered by **Swiggy MCP**.

Swiggy CampusSquad turns fragmented, low-AOV, high-friction hostel gate deliveries into batched, high-margin **Hostel Pool-Drops** and effortless **Squad Dineout** outings for verified Indian college students.

---

## 1. Problem Statement

College campuses represent one of India's highest-density food demand clusters, yet delivery unit economics suffer from three compounding bottlenecks:

1. **Fragmented Solo Orders**: 8–15 students in the same hostel block order ₹150–₹220 meals independently within the same 20-minute window, triggering redundant delivery fees and rider trips.
2. **Campus Gate Bottleneck**: Delivery partners lose 8–14 minutes waiting at main security gates per solo handoff, depressing rider throughput and earnings per hour.
3. **Group Dining Coordination Tax**: Organizing post-exam or weekend squad outings across mixed veg/non-veg diets, split budgets, and live table availability devolves into messy group chats.

---

## 2. Dual-Engine Solution Architecture

Swiggy CampusSquad unifies two campus-native workflows inside a single Swiggy consumer experience:

### Engine A — Hostel Pool-Drop (Batched Delivery)
- **Timed Gate Drop Windows**: Students join or launch 15–25 minute drop windows anchored to a verified Hostel Gate (e.g., *IIT Bombay Main Gate / Hostel 10*, *VIT Vellore Men's Hostel Gate 2*, *BITS Pilani Rotunda Gate*, *NIT Trichy Amber Hostel Gate*).
- **Unified Cart + Instant Split**: Individual student baskets merge into a single merchant/gate batch via Swiggy Food MCP, unlocking bulk coupon tiers (`CAMPUS50`, `HOSTELBATCH`) and waiving solo delivery fees.
- **One-Handoff Rider Dispatch**: One rider drops the labeled squad crate at the hostel gate, cutting rider wait time per order by up to 75% and increasing AOV by 3x–5x.

### Engine B — Squad Dineout (AI Group Outing Concierge)
- **Dietary & Budget Harmonizer**: Captures squad size, veg/non-veg/jain/eggetarian split, per-head budget, and vibe preference (e.g., celebration, quick bites, late-night hangout).
- **Live Dineout Matching**: Queries Swiggy Dineout MCP for group-friendly seating, student-friendly combos, and instant pre-applied Dineout table offers.
- **Frictionless Booking**: Reserves tables and generates transparent per-head bill split previews.

---

## 3. Swiggy MCP Integration & Tool Matrix

Swiggy CampusSquad implements a full **Streamable HTTP JSON-RPC 2.0** client and **OAuth 2.1 PKCE** bridge for Swiggy's two official MCP servers, backed by a **100% schema-authentic Sandbox Execution Engine** with automatic Live → Sandbox failover.

| Surface | Endpoint | Protocol | Registered Tools (17 Total) |
| :--- | :--- | :--- | :--- |
| **Swiggy Food MCP** | `https://mcp.swiggy.com/food` | Streamable HTTP · JSON-RPC 2.0 · OAuth 2.1 PKCE | `get_addresses`, `search_restaurants`, `search_menu`, `get_restaurant_menu`, `update_food_cart`, `get_food_cart`, `flush_food_cart`, `fetch_food_coupons`, `apply_food_coupon`, `get_payment_options`, `place_food_order`, `track_food_order` |
| **Swiggy Dineout MCP** | `https://mcp.swiggy.com/dineout` | Streamable HTTP · JSON-RPC 2.0 · OAuth 2.1 PKCE | `search_restaurants_dineout`, `get_restaurant_details`, `get_available_slots`, `book_table`, `get_booking_status` |

### Running in Sandbox Mode (Default — Zero Credentials Needed)
By default (`SWIGGY_MCP_MODE=sandbox`), all 17 tools execute against a stateful in-memory campus store (`src/lib/mcp/sandbox-store.ts`) mirroring Swiggy's real MCP contracts (`vegFilter: 1`, `STORE_99` / `BOLT` collections, `offers.coupon_discount`, evening Dineout slots, and order/booking tracking).

### Connecting a Real Swiggy Account over Localhost (OAuth 2.1 PKCE)
1. Set `NEXT_PUBLIC_APP_URL=http://localhost:3000` and a 32+ character `SWIGGY_MCP_SESSION_SECRET` in `.env.local`.
2. Start the dev server (`npm run dev`) and visit [http://localhost:3000/mcp](http://localhost:3000/mcp) (or open the **MCP Trace** drawer).
3. Click **Connect Swiggy Account (OAuth 2.1)**:
   - `GET /api/mcp/auth/start` generates an RFC 7636 S256 PKCE verifier/challenge + HMAC-SHA256 CSRF state, discovers `/.well-known/oauth-protected-resource` and `/.well-known/oauth-authorization-server`, and attempts Dynamic Client Registration.
   - `GET /api/mcp/auth/callback` exchanges the authorization code and seals the access token inside an AES-256-GCM encrypted **HttpOnly** cookie (`swiggy_mcp_session`).
   - If upstream OAuth discovery is gated or the token expires, `/api/mcp/invoke` automatically fails over to Sandbox mode with a telemetry warning in the Trace Inspector.

### MCP API Endpoints
- `GET /api/mcp/status` — Active connection state, endpoints, and Food/Dineout tool counts
- `GET /api/mcp/tools?server=food|dineout` — Full Zod-validated tool catalog and stage groupings
- `POST /api/mcp/invoke` — Unified tool execution router returning raw JSON-RPC 2.0 envelopes + `latencyMs`
- `GET /api/mcp/auth/start`, `GET /api/mcp/auth/callback`, `POST /api/mcp/auth/logout` — OAuth 2.1 PKCE lifecycle

Every MCP invocation emits structured JSON-RPC telemetry into the **MCP Trace Inspector Drawer** and the interactive **`/mcp` Playground**, giving judges and engineers full observability into tool latency, request/response payloads, and sandbox vs. live mode status.

### Hostel Pool-Drop MCP Sequence & Judge Demo Flow (`/pool` & `/pool/[id]`)

1. **Discover & Launch (`/pool`)**:
   - Click **Sync Nearby via Swiggy MCP** to call `get_addresses` + `search_restaurants`.
   - Click **Create New Pool-Drop** to search kitchens via `search_restaurants`, set a 10/15/20 min gate window, and jump straight into `/pool/[id]`.
2. **Add Cravings & Simulate Roommate Join (`/pool/[id]`)**:
   - Browse the kitchen menu (`get_restaurant_menu`) with **Pure Veg** and **Under ₹150** filters.
   - Click **Simulate Roommate Join (+1 Peer)** to watch a hostel peer (e.g., *Aarav · Room 304*) join in real time, pushing the **MOV Progress Meter** across **₹199 (Free Delivery)**, **₹299 (`SWIGGYSTUDENT`)**, **₹499 (`POOLPARTY150`)**, and **₹799 (`MEGAHOSTEL225`)**.
3. **AI Coupon Optimizer & MCP Cart Sync**:
   - Click **Sync & Optimize via MCP** to run the live 4-step pipeline:
     `flush_food_cart` → `update_food_cart` → `fetch_food_coupons` → `apply_food_coupon`.
   - Inspect proportional GST/delivery/coupon allocation in the **Transparent Pro-Rata Bill Split** table and **Solo vs. Pool-Drop Savings** banner.
4. **Consolidated Gate Checkout & Live Tracker**:
   - Click **Lock Pool & Checkout via Swiggy MCP** to run `get_payment_options` → `place_food_order` → `track_food_order`, revealing the **Live Gate Drop Tracker**, **Gate Pickup OTP**, and roommate handoff checklist.

### Squad Outing Concierge & Stay-In Hostel Party Flip (`/dineout` & `/dineout/[id]`)

1. **AI Natural-Language Outing Planner (`/dineout`)**:
   - Type or pick a campus prompt (e.g., *"8 friends, ₹400/head max, 3 veg + 5 non-veg, birthday treat tonight 8 PM"*).
   - Click **Find Squad Venues via Swiggy Dineout MCP** (`search_restaurants_dineout`), inspect venue details & slots (`get_restaurant_details` + `get_available_slots`), shortlist 2–3 spots, and click **Launch Squad Vote Poll**.
2. **Squad Voting & Per-Head Budget Split (`/dineout/[id]`)**:
   - Click **Simulate Squad Votes (+4 Peers)** to watch consensus lock onto the top venue alongside live peer quips and a **Regular Walk-In vs. Swiggy Dineout + Student DineCash** per-head estimator.
3. **Live Slot Reservation & Confirmed Table Pass**:
   - Select an evening slot (`get_available_slots`) and reserve via `book_table` → `get_booking_status` to issue a **Confirmed Table Pass** with check-in code and WhatsApp share text.
4. **Cross-Ecosystem "Stay-In Hostel Party Flip" (Dineout → Food Pool-Drop)**:
   - If it rains or plans shift indoors, click **Stay-In Hostel Party Flip → Launch Pool-Drop** to automatically convert the squad's headcount, dietary split, and occasion into a live **Swiggy Food Hostel Party Pool-Drop** (`POST /api/pools`) and redirect straight to `/pool/[newPoolId]`.

---

## 4. Tech Stack

- **Framework**: Next.js 15 (App Router, Turbopack)
- **Language**: TypeScript (`strict: true`)
- **Styling**: Tailwind CSS v4 + Swiggy CampusSquad design tokens (`#FC8019` Swiggy Orange, `#6C47FF` Dineout Violet, `#1BA672` Savings Green, `#1B1E24` Deep Slate, `#FFF7F2` Warm Cream)
- **Validation**: Zod schemas for campus verification, pool creation, and Dineout squad constraints
- **Icons**: `lucide-react`

---

## 5. Local Setup Instructions

### Prerequisites
- Node.js `>= 20.x`
- npm `>= 10.x`

### Steps

```bash
# 1. Clone the repository
git clone https://github.com/PRAJEENS2024/swiggy-campussquad.git
cd swiggy-campussquad

# 2. Install dependencies
npm install

# 3. Configure environment variables
cp .env.example .env.local
# Keep SWIGGY_MCP_MODE=sandbox for zero-credential local simulation

# 4. Run development server
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) in your browser.

### Verification Commands

```bash
npm run verify
npx tsc --noEmit
npm run lint
npm run build
```

---

## 6. 2-Minute Judge Demo Walkthrough (6-Beat Tour)

Click **Demo Tour** in the top Navbar (or **Launch Guided Demo** on the Home page) to step through all 6 beats, or click **Reset Demo** (`POST /api/demo/reset`) between takes:

1. **Campus Hub & Gate Selector (`/`)** — Switch between IIT Bombay, VIT Vellore, BITS Pilani, and NIT Trichy gates, inspect Student Rewards status, and view live gate pulse (`get_addresses`, `fetch_food_coupons`).
2. **Hostel Pool-Drop & Roommate Join (`/pool/pool-late-night-study`)** — Add a student craving (`get_restaurant_menu`) and click **Simulate Roommate Join (+1 Peer)** to push MOV past ₹499+/₹799+ in real time.
3. **Live Swiggy Food MCP Optimizer & Checkout (`/pool/pool-late-night-study`)** — Run **Sync & Optimize via MCP** (`flush_food_cart` → `update_food_cart` → `fetch_food_coupons` → `apply_food_coupon`) and **Lock Pool & Checkout** (`get_payment_options` → `place_food_order` → `track_food_order`) to unlock the Gate Pickup OTP & roommate checklist.
4. **Squad Dineout AI Planner & Voting (`/dineout`)** — Use the NL prompt bar (`search_restaurants_dineout`), shortlist 2–3 spots, launch a Squad Poll, and click **Simulate Squad Votes (+4 Peers)** before reserving (`get_available_slots` → `book_table` → `get_booking_status`).
5. **Stay-In Hostel Party Flip (`/dineout/outing-block-b-bday`)** — Convert an entire Dineout squad directly into a batched Swiggy Food Hostel Party Pool-Drop (`POST /api/pools`) in 1 click.
6. **Unit-Economics Impact & Live MCP Inspector (`/impact` & Drawer)** — Adjust campus sliders (1 to 300 campuses), inspect the 5→1 Rider Gate-Batching SVG diagram, copy Slide 4 & 5 pitch metrics, and review live JSON-RPC payloads in the MCP Trace Inspector.

---

## 7. Project Structure

```text
scripts/
└── verify-prototype.mjs            # Zero-dependency structure, MCP tool & TypeScript verifier
src/
├── app/
│   ├── api/
│   │   ├── demo/reset/route.ts     # Restores seeded pools, outings & sandbox MCP state
│   │   ├── health/route.ts         # App & Swiggy MCP config + registry counts
│   │   ├── impact/summary/route.ts # Live session & baseline economics API
│   │   ├── mcp/                    # status, tools, invoke, auth/{start,callback,logout}
│   │   ├── outings/                # GET/POST /api/outings & GET/PATCH /api/outings/[id]
│   │   └── pools/                  # GET/POST /api/pools & GET/PATCH /api/pools/[id]
│   ├── dineout/                    # Squad Concierge Hub (/dineout) & Voting/Booking Room (/dineout/[id])
│   ├── impact/page.tsx             # Business Impact Simulator, SVG diagrams & Rollout Roadmap
│   ├── mcp/page.tsx                # Swiggy MCP Architecture & Live Playground
│   ├── pool/                       # Pool-Drop Hub (/pool) & Interactive Pool Room (/pool/[id])
│   ├── error.tsx / loading.tsx / not-found.tsx / icon.svg
│   ├── globals.css                 # Swiggy CampusSquad design tokens & animations
│   ├── layout.tsx                  # Root layout with Fonts, Toast, MCP, Campus, Pool, Outing & DemoTour providers
│   └── page.tsx                    # Mode-Selector Home & live campus pulse
├── components/
│   ├── campus/                     # CampusGateModal
│   ├── demo/                       # DemoResetButton, JudgeDemoTourBar
│   ├── dineout/                    # SquadPromptComposer, VenueMatchCard, SquadVotePollCard, ConfirmedBookingPass, StayInFlipCard, etc.
│   ├── home/                       # HeroBanner, ModeCards, LiveGateTicker, EcosystemStrip
│   ├── impact/                     # CampusAssumptionsPanel, ExecutiveKpiStrip, SoloVsPoolEconomicsTable, RiderGateBatchingVisual, MultiCampusScaleChart, ExportCaseSnapshotCard, etc.
│   ├── layout/                     # Navbar & MobileNav
│   ├── mcp/                        # McpTraceDrawer, McpTraceCard, McpJsonViewer, McpConnectionPanel, McpToolPlayground
│   ├── pool/                       # MovProgressMeter, RestaurantMenuBrowser, SharedPoolCartList, AiCouponOptimizerCard, TransparentBillSplitTable, LiveGateDropTracker, etc.
│   └── ui/                         # Button, Card, StatCard, Badge, Drawer, Modal, ToastContainer
├── context/                        # Campus, McpTrace, Pool, Outing, Toast & DemoTour providers
├── data/                           # campuses, restaurants, mock-pools, mock-outings, impact-data
├── lib/                            # mcp/, pool/, dineout/, impact/, schemas/, utils.ts
└── types/                          # campus, pool, dineout, mcp, impact
```

---

## 8. Competition & Privacy Notice

- Keep this repository **private** in accordance with Swiggy **Food for Thought 2.0** competition guidelines.
- Never commit `.env.local` or live OAuth tokens (`SWIGGY_MCP_AUTH_TOKEN`, `SWIGGY_MCP_SESSION_SECRET`). Live Swiggy MCP OAuth tokens are stored exclusively in AES-256-GCM encrypted `HttpOnly` server cookies.

---

## Production Security & Strict Auth Wall (Step 10)

- **Public routes only:** `/`, `/login`, `/register`, `/api/health`, `/api/auth/login`, `/api/auth/register`, `/api/auth/logout`, `/api/auth/me`.
- **Authenticated routes & APIs:** `/pool*`, `/dineout*`, `/impact*`, `/mcp*`, `/api/pools*`, `/api/outings*`, `/api/impact*`, `/api/mcp/*`, `/api/demo/reset`.
- **Universal Web Crypto Auth Token (`src/lib/auth/edge-token.ts`):** AES-256-GCM + HMAC-SHA256 stateless token verified identically in Vercel Edge Middleware (`src/middleware.ts`) and Node.js API handlers (`requireAuth()`).
- **Serverless Signup Persistence:** Newly registered accounts are hashed with `crypto.scrypt` (16-byte random salt, `timingSafeEqual` verification) and persisted both in memory and inside an encrypted `HttpOnly` backup cookie (`swiggy_reg_vault`) so accounts survive Vercel serverless cold starts.
- **Hardened Defenses:** Open-redirect sanitizer (`sanitizeRedirectPath`), Vercel/Netlify-aware CSRF `Origin`/`Referer` verification, sliding-window per-IP rate limiting (`429` + `Retry-After`), `Cache-Control: no-store` on private responses, and strict CSP/HSTS/COOP security headers in `next.config.ts`.

---

## Vercel Production Deployment Guide (`bom1` Mumbai Region)

1. Import this **private** GitHub repository in **Vercel** (`vercel.json` pre-configures `framework: "nextjs"`, `regions: ["bom1"]`, and immutable asset caching).
2. In **Project Settings → Environment Variables** (Production & Preview), add:
   ```bash
   NEXT_PUBLIC_APP_URL=https://your-project.vercel.app
   AUTH_SESSION_SECRET=<32+-char-random-hex>
   SWIGGY_MCP_SESSION_SECRET=<32+-char-random-hex>
   SWIGGY_MCP_FOOD_URL=https://mcp.swiggy.com/food
   SWIGGY_MCP_DINEOUT_URL=https://mcp.swiggy.com/dineout
   SWIGGY_MCP_MODE=sandbox
   ```
   Generate strong secrets locally with:
   ```bash
   node -e "console.log(require('crypto').randomBytes(32).toString('hex'))"
   ```
3. Deploy — then verify `GET /api/health` returns `{ "status": "ok", "security": { "authWall": "enabled", "edgeCrypto": true, "envConfigured": true } }`.
4. **Optional Netlify Fallback:** `netlify.toml` is included with `@netlify/plugin-nextjs`; configure the same environment variables in Netlify Site Settings.
5. **Private Competition Submission Note:** Keep this repository **private** per Swiggy Food for Thought 2.0 rules, and never commit `.env.local` or real secrets.
