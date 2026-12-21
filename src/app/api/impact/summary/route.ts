import { NextRequest, NextResponse } from "next/server";
import { listOutings } from "@/lib/dineout/outing-store";
import { calculateDineoutSquadEconomics } from "@/lib/impact/dineout-economics";
import { calculateFoodPoolEconomics } from "@/lib/impact/food-economics";
import {
  buildMultiCampusProjections,
  DEFAULT_ECONOMICS_INPUT,
} from "@/lib/impact/scale-projector";
import { listPools } from "@/lib/pool/pool-store";
import { requireAuth } from "@/lib/security/auth-guard";

export async function GET(request: NextRequest) {
  const auth = await requireAuth(request, {
    roles: ["student", "captain", "admin"],
    checkCsrf: false,
    rateLimitKey: "impact:summary",
    rateLimitMax: 60,
  });
  if (!auth.ok) return auth.response;
  const pools = listPools();
  const outings = listOutings();

  const food = calculateFoodPoolEconomics(DEFAULT_ECONOMICS_INPUT);
  const dineout = calculateDineoutSquadEconomics(
    DEFAULT_ECONOMICS_INPUT,
    food.monthlyFoodGmvINR
  );
  const projections = buildMultiCampusProjections(DEFAULT_ECONOMICS_INPUT);

  const livePoolGmvINR = pools.reduce(
    (sum, p) => sum + p.currentBatchValueINR,
    0
  );
  const liveStudentsPooling = pools.reduce(
    (sum, p) => sum + p.participants.length,
    0
  );
  const liveRidersSaved = pools.reduce(
    (sum, p) => sum + p.ridersSavedCount,
    0
  );

  return NextResponse.json(
    {
      status: "ok",
      timestampIso: new Date().toISOString(),
      liveSession: {
        activePoolsCount: pools.length,
        liveStudentsPooling,
        livePoolGmvINR,
        liveRidersSaved,
        activeOutingsCount: outings.length,
        totalSquadCoversPlanned: outings.reduce(
          (sum, o) => sum + o.partySize,
          0
        ),
      },
      baselineEconomics: {
        input: DEFAULT_ECONOMICS_INPUT,
        food,
        dineout,
        projections,
      },
    },
    {
      status: 200,
      headers: { "Cache-Control": "no-store, private" },
    }
  );
}
