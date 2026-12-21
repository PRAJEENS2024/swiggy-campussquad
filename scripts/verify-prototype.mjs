import { execSync } from "node:child_process";
import fs from "node:fs";
import path from "node:path";

const root = process.cwd();

const requiredFiles = [
  // Core App Routes & UX boundaries
  "src/app/page.tsx",
  "src/app/pool/page.tsx",
  "src/app/pool/[id]/page.tsx",
  "src/app/dineout/page.tsx",
  "src/app/dineout/[id]/page.tsx",
  "src/app/impact/page.tsx",
  "src/app/mcp/page.tsx",
  "src/app/loading.tsx",
  "src/app/error.tsx",
  "src/app/not-found.tsx",
  "src/app/icon.svg",

  // API Endpoints
  "src/app/api/health/route.ts",
  "src/app/api/demo/reset/route.ts",
  "src/app/api/impact/summary/route.ts",
  "src/app/api/pools/route.ts",
  "src/app/api/pools/[id]/route.ts",
  "src/app/api/outings/route.ts",
  "src/app/api/outings/[id]/route.ts",
  "src/app/api/mcp/status/route.ts",
  "src/app/api/mcp/tools/route.ts",
  "src/app/api/mcp/invoke/route.ts",
  "src/app/api/mcp/auth/start/route.ts",
  "src/app/api/mcp/auth/callback/route.ts",
  "src/app/api/mcp/auth/logout/route.ts",

  // MCP, Pool, Dineout & Impact Engines
  "src/lib/mcp/tools-food.ts",
  "src/lib/mcp/tools-dineout.ts",
  "src/lib/mcp/registry.ts",
  "src/lib/mcp/router.ts",
  "src/lib/mcp/sandbox-store.ts",
  "src/lib/pool/pool-store.ts",
  "src/lib/pool/mov-engine.ts",
  "src/lib/pool/bill-splitter.ts",
  "src/lib/pool/coupon-optimizer.ts",
  "src/lib/dineout/outing-store.ts",
  "src/lib/dineout/prompt-parser.ts",
  "src/lib/dineout/venue-scorer.ts",
  "src/lib/impact/food-economics.ts",
  "src/lib/impact/dineout-economics.ts",
  "src/lib/impact/scale-projector.ts",

  // Auth, Custom Brand Assets & 3D Food Motion System
  "public/assets/swiggy-logo-primary.jpg",
  "public/assets/swiggy-logo-alt.jpg",
  "src/lib/auth/edge-token.ts",
  "src/lib/auth/session.ts",
  "src/lib/auth/user-store.ts",
  "src/lib/security/redirect.ts",
  "src/lib/security/csrf.ts",
  "src/middleware.ts",
  "src/components/auth/ProtectedRouteGate.tsx",
  "src/lib/motion/springs.ts",
  "src/components/motion/MotionRootProvider.tsx",
  "src/components/motion/FoodIcons3D.tsx",
  "src/components/motion/ScrollDownFoodFX.tsx",
  "src/components/motion/DoubleClick3DCursorFX.tsx",
  "src/components/motion/PageTransitionWrapper.tsx",

  // Production Deployment Packaging
  "vercel.json",
  "netlify.toml",
];

let failures = 0;

console.log("1. Checking required routes, stores, and MCP modules...");
for (const rel of requiredFiles) {
  const full = path.join(root, rel);
  if (!fs.existsSync(full)) {
    console.error(`   [MISSING] ${rel}`);
    failures++;
  }
}
if (failures === 0) {
  console.log(`   [OK] All ${requiredFiles.length} core files verified.`);
}

console.log("2. Checking Food & Dineout MCP tool definitions...");
const foodToolsSrc = fs.readFileSync(
  path.join(root, "src/lib/mcp/tools-food.ts"),
  "utf8"
);
const dineoutToolsSrc = fs.readFileSync(
  path.join(root, "src/lib/mcp/tools-dineout.ts"),
  "utf8"
);

const expectedFoodTools = [
  "get_addresses",
  "search_restaurants",
  "search_menu",
  "get_restaurant_menu",
  "update_food_cart",
  "get_food_cart",
  "flush_food_cart",
  "fetch_food_coupons",
  "apply_food_coupon",
  "get_payment_options",
  "place_food_order",
  "track_food_order",
];
const expectedDineoutTools = [
  "search_restaurants_dineout",
  "get_restaurant_details",
  "get_available_slots",
  "book_table",
  "get_booking_status",
];

for (const tool of expectedFoodTools) {
  if (!foodToolsSrc.includes(`name: "${tool}"`)) {
    console.error(`   [MISSING FOOD TOOL] ${tool}`);
    failures++;
  }
}
for (const tool of expectedDineoutTools) {
  if (!dineoutToolsSrc.includes(`name: "${tool}"`)) {
    console.error(`   [MISSING DINEOUT TOOL] ${tool}`);
    failures++;
  }
}
if (failures === 0) {
  console.log(
    `   [OK] Verified ${expectedFoodTools.length} Food MCP tools and ${expectedDineoutTools.length} Dineout MCP tools.`
  );
}

console.log("3. Checking .gitignore excludes .env.local...");
const gitignore = fs.readFileSync(path.join(root, ".gitignore"), "utf8");
if (!gitignore.includes(".env.local")) {
  console.error("   [FAIL] .gitignore does not exclude .env.local");
  failures++;
} else {
  console.log("   [OK] .env.local is excluded in .gitignore.");
}

console.log("4. Running TypeScript check (npx tsc --noEmit)...");
try {
  execSync("npx tsc --noEmit", { stdio: "inherit" });
  console.log("   [OK] TypeScript check passed with 0 errors.");
} catch {
  console.error("   [FAIL] TypeScript compilation failed.");
  failures++;
}

if (failures > 0) {
  console.error(`\nVerification failed with ${failures} issue(s).`);
  process.exit(1);
}

console.log("\nAll Swiggy CampusSquad verification checks passed!");
