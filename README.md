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

## 3. Swiggy MCP Integration Plan

Swiggy CampusSquad is architected around Swiggy's Model Context Protocol (MCP) endpoints with a deterministic **Sandbox Mode** and **Live MCP Mode** toggle:

| Surface | Endpoint | Core MCP Tools |
| :--- | :--- | :--- |
| **Swiggy Food MCP** | `https://mcp.swiggy.com/food` | `get_addresses`, `search_restaurants`, `get_restaurant_menu`, `fetch_food_coupons`, `update_food_cart`, `apply_food_coupon` |
| **Swiggy Dineout MCP** | `https://mcp.swiggy.com/dineout` | `search_dineout_restaurants`, `get_dineout_availability`, `book_dineout_table` |

Every MCP invocation emits structured JSON-RPC telemetry into the **MCP Trace Drawer**, giving judges and engineers full observability into tool latency, request payloads, coupon optimizations, and sandbox vs. live mode status.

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
npm run lint
npm run build
```

---

## 6. Project Structure (Foundation)

```text
src/
├── app/
│   ├── api/health/route.ts   # App & Swiggy MCP config health endpoint
│   ├── dineout/page.tsx      # Squad Dineout concierge route
│   ├── impact/page.tsx       # Unit economics & sustainability impact route
│   ├── pool/page.tsx         # Hostel Pool-Drop route
│   ├── globals.css           # Swiggy CampusSquad design tokens & animations
│   ├── layout.tsx            # Root layout with Google Fonts & CampusProvider
│   └── page.tsx              # Mode-Selector Home & live campus pulse
├── components/
│   ├── campus/               # Campus Gate & Student ID Quick-Switch modal
│   ├── home/                 # HeroBanner, ModeCards, LiveGateTicker, EcosystemStrip
│   ├── layout/               # Navbar & mobile BottomTabBar
│   ├── mcp/                  # Floating MCP Trace Drawer shell
│   └── ui/                   # Button, Card, StatCard, Badge, Drawer, Modal
├── context/                  # CampusContext (selected campus, gate, student badge, MCP mode)
├── data/                     # Campuses, curated restaurants, and active mock pool windows
├── lib/                      # Utilities & Zod validation schemas
└── types/                    # Domain models (campus, pool, dineout, mcp)
```
