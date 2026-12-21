"use client";

import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useState,
} from "react";
import { MOCK_POOLS } from "@/data/mock-pools";
import { useAuth } from "@/context/AuthContext";
import { useCampus } from "@/context/CampusContext";
import { useSwiggyMcp } from "@/context/McpTraceContext";
import {
  optimizeSwiggyMcpCoupons,
  type CouponOptimizationReport,
  type McpCouponCandidate,
} from "@/lib/pool/coupon-optimizer";
import type { CreatePoolInput } from "@/lib/schemas/pool-schemas";
import type { McpSyncStep, PoolDropWindow } from "@/types/pool";

interface PoolContextValue {
  pools: PoolDropWindow[];
  isLoading: boolean;
  isSyncingMcp: boolean;
  paidStudentIdsByPool: Record<string, string[]>;
  syncStepsByPool: Record<string, McpSyncStep[]>;
  couponReportsByPool: Record<string, CouponOptimizationReport>;
  refreshPools: () => Promise<void>;
  getPool: (poolId: string) => PoolDropWindow | undefined;
  fetchPoolById: (poolId: string) => Promise<PoolDropWindow | null>;
  createNewPool: (input: CreatePoolInput) => Promise<PoolDropWindow | null>;
  updateStudentItem: (
    poolId: string,
    menuItemId: string,
    quantityDelta: number
  ) => Promise<void>;
  simulateRoommateJoin: (poolId: string) => Promise<PoolDropWindow | null>;
  toggleUpiPaid: (poolId: string, studentId: string) => Promise<void>;
  toggleStudentCollected: (poolId: string, studentId: string) => Promise<void>;
  syncPoolToSwiggyMcp: (
    poolId: string,
    preferredCouponCode?: string
  ) => Promise<CouponOptimizationReport | null>;
  checkoutPoolViaSwiggyMcp: (
    poolId: string,
    paymentMethod: string,
    deliveryInstructions?: string
  ) => Promise<PoolDropWindow | null>;
}

const PoolContext = createContext<PoolContextValue | undefined>(undefined);

function upsertPoolInList(
  list: PoolDropWindow[],
  nextPool: PoolDropWindow
): PoolDropWindow[] {
  const exists = list.some((p) => p.id === nextPool.id);
  if (!exists) return [nextPool, ...list];
  return list.map((p) => (p.id === nextPool.id ? nextPool : p));
}

export function PoolProvider({ children }: { children: React.ReactNode }) {
  const { isAuthenticated } = useAuth();
  const { student } = useCampus();
  const { invokeTool } = useSwiggyMcp();

  const [pools, setPools] = useState<PoolDropWindow[]>(MOCK_POOLS);
  const [isLoading, setIsLoading] = useState<boolean>(false);
  const [isSyncingMcp, setIsSyncingMcp] = useState<boolean>(false);
  const [paidStudentIdsByPool, setPaidStudentIdsByPool] = useState<
    Record<string, string[]>
  >({});
  const [syncStepsByPool, setSyncStepsByPool] = useState<
    Record<string, McpSyncStep[]>
  >({});
  const [couponReportsByPool, setCouponReportsByPool] = useState<
    Record<string, CouponOptimizationReport>
  >({});

  const refreshPools = useCallback(async () => {
    if (!isAuthenticated) return;
    setIsLoading(true);
    try {
      const res = await fetch("/api/pools", { cache: "no-store" });
      if (!res.ok) return;
      const json = (await res.json()) as { pools?: PoolDropWindow[] };
      if (Array.isArray(json.pools)) {
        setPools(json.pools);
      }
    } finally {
      setIsLoading(false);
    }
  }, [isAuthenticated]);

  useEffect(() => {
    if (!isAuthenticated) {
      setPaidStudentIdsByPool({});
      setSyncStepsByPool({});
      setCouponReportsByPool({});
      return;
    }
    void refreshPools();
  }, [isAuthenticated, refreshPools]);

  const getPool = useCallback(
    (poolId: string) => pools.find((p) => p.id === poolId),
    [pools]
  );

  const fetchPoolById = useCallback(
    async (poolId: string): Promise<PoolDropWindow | null> => {
      const res = await fetch(`/api/pools/${encodeURIComponent(poolId)}`, {
        cache: "no-store",
      });
      if (!res.ok) return null;
      const json = (await res.json()) as {
        pool?: PoolDropWindow;
        paidStudentIds?: string[];
      };
      if (json.pool) {
        const fetched = json.pool;
        setPools((prev) => upsertPoolInList(prev, fetched));
        if (json.paidStudentIds) {
          const paidIds = json.paidStudentIds;
          setPaidStudentIdsByPool((prev) => ({ ...prev, [poolId]: paidIds }));
        }
        return fetched;
      }
      return null;
    },
    []
  );

  const createNewPool = useCallback(
    async (input: CreatePoolInput): Promise<PoolDropWindow | null> => {
      const res = await fetch("/api/pools", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          ...input,
          captainId: input.captainId ?? student.id,
          captainName: input.captainName ?? student.name,
          captainHostelBlock: input.captainHostelBlock ?? student.hostelBlock,
        }),
      });
      if (!res.ok) return null;
      const json = (await res.json()) as { pool?: PoolDropWindow };
      if (json.pool) {
        const created = json.pool;
        setPools((prev) => upsertPoolInList(prev, created));
        return created;
      }
      return null;
    },
    [student.hostelBlock, student.id, student.name]
  );

  const patchPool = useCallback(
    async (
      poolId: string,
      payload: Record<string, unknown>
    ): Promise<PoolDropWindow | null> => {
      const res = await fetch(`/api/pools/${encodeURIComponent(poolId)}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      if (!res.ok) return null;
      const json = (await res.json()) as {
        pool?: PoolDropWindow;
        paidStudentIds?: string[];
      };
      if (json.pool) {
        const updated = json.pool;
        setPools((prev) => upsertPoolInList(prev, updated));
        if (json.paidStudentIds) {
          const paidIds = json.paidStudentIds;
          setPaidStudentIdsByPool((prev) => ({ ...prev, [poolId]: paidIds }));
        }
        return updated;
      }
      return null;
    },
    []
  );

  const updateStudentItem = useCallback(
    async (poolId: string, menuItemId: string, quantityDelta: number) => {
      await patchPool(poolId, {
        action: "upsert_item",
        studentId: student.id,
        studentName: student.name,
        hostelBlock: student.hostelBlock,
        roomNumber: "214",
        menuItemId,
        quantityDelta,
      });
    },
    [patchPool, student.hostelBlock, student.id, student.name]
  );

  const simulateRoommateJoin = useCallback(
    async (poolId: string) => {
      return patchPool(poolId, { action: "simulate_join" });
    },
    [patchPool]
  );

  const toggleUpiPaid = useCallback(
    async (poolId: string, studentId: string) => {
      await patchPool(poolId, { action: "toggle_upi", studentId });
    },
    [patchPool]
  );

  const toggleStudentCollected = useCallback(
    async (poolId: string, studentId: string) => {
      await patchPool(poolId, { action: "toggle_collected", studentId });
    },
    [patchPool]
  );

  const syncPoolToSwiggyMcp = useCallback(
    async (
      poolId: string,
      preferredCouponCode?: string
    ): Promise<CouponOptimizationReport | null> => {
      const pool = pools.find((p) => p.id === poolId);
      if (!pool) return null;

      setIsSyncingMcp(true);
      const initialSteps: McpSyncStep[] = [
        {
          id: "flush",
          toolName: "flush_food_cart",
          label: "Reset Swiggy Food Cart",
          status: "running",
        },
        {
          id: "update",
          toolName: "update_food_cart",
          label: "Merge Squad Items into Gate Cart",
          status: "idle",
        },
        {
          id: "fetch",
          toolName: "fetch_food_coupons",
          label: "Fetch Eligible Student & Pool Coupons",
          status: "idle",
        },
        {
          id: "apply",
          toolName: "apply_food_coupon",
          label: "Apply Highest-Yield Swiggy Coupon",
          status: "idle",
        },
      ];
      setSyncStepsByPool((prev) => ({ ...prev, [poolId]: initialSteps }));

      const updateStep = (
        id: string,
        patch: Partial<McpSyncStep>,
        nextRunningId?: string
      ) => {
        setSyncStepsByPool((prev) => {
          const list = prev[poolId] ?? initialSteps;
          return {
            ...prev,
            [poolId]: list.map((step) => {
              if (step.id === id) return { ...step, ...patch };
              if (nextRunningId && step.id === nextRunningId) {
                return { ...step, status: "running" };
              }
              return step;
            }),
          };
        });
      };

      try {
        // 1. flush_food_cart
        const flushRes = await invokeTool("food", "flush_food_cart", {
          confirm: true,
        });
        updateStep(
          "flush",
          {
            status: flushRes.ok ? "done" : "error",
            latencyMs: flushRes.latencyMs,
          },
          "update"
        );

        // 2. update_food_cart
        const cartItems = (pool.orders[0]?.items ?? []).map((item) => ({
          menuItemId: item.menuItemId,
          quantity: item.quantity,
          studentName: item.orderedByName,
          hostelBlock: pool.gateName,
        }));

        const updateRes = await invokeTool("food", "update_food_cart", {
          restaurantId: pool.restaurantId,
          addressId: pool.gateId,
          mode: "replace",
          items:
            cartItems.length > 0
              ? cartItems
              : [{ menuItemId: "m-beh-1", quantity: 1 }],
        });

        const subtotal = pool.currentBatchValueINR;
        updateStep(
          "update",
          {
            status: updateRes.ok ? "done" : "error",
            latencyMs: updateRes.latencyMs,
            detail: `${cartItems.length} squad lines • ₹${subtotal}`,
          },
          "fetch"
        );

        // 3. fetch_food_coupons
        const fetchRes = await invokeTool("food", "fetch_food_coupons", {
          restaurantId: pool.restaurantId,
          cartTotalINR: subtotal,
          studentVerified: student.isVerified,
        });

        const rawCoupons = Array.isArray(fetchRes.data?.coupons)
          ? (fetchRes.data.coupons as McpCouponCandidate[])
          : [];

        const report = optimizeSwiggyMcpCoupons(subtotal, rawCoupons);
        updateStep(
          "fetch",
          {
            status: fetchRes.ok ? "done" : "error",
            latencyMs: fetchRes.latencyMs,
            detail: `${rawCoupons.filter((c) => c.eligible).length} eligible`,
          },
          "apply"
        );

        // 4. apply_food_coupon
        const chosenCode =
          preferredCouponCode ??
          report.winningCoupon?.code ??
          pool.couponCode ??
          "SWIGGYSTUDENT";

        const applyRes = await invokeTool("food", "apply_food_coupon", {
          couponCode: chosenCode,
        });

        const offers = applyRes.data?.offers as
          | { coupon_discount?: number; coupon_code?: string }
          | undefined;
        const discountApplied =
          offers?.coupon_discount ??
          report.winningCoupon?.estimatedSavingINR ??
          0;

        updateStep("apply", {
          status: applyRes.ok ? "done" : "error",
          latencyMs: applyRes.latencyMs,
          detail: `${chosenCode} (-₹${discountApplied})`,
        });

        setCouponReportsByPool((prev) => ({ ...prev, [poolId]: report }));

        await patchPool(poolId, {
          action: "apply_coupon",
          couponCode: chosenCode,
          discountINR: discountApplied,
        });

        return report;
      } finally {
        setIsSyncingMcp(false);
      }
    },
    [invokeTool, patchPool, pools, student.isVerified]
  );

  const checkoutPoolViaSwiggyMcp = useCallback(
    async (
      poolId: string,
      paymentMethod: string,
      deliveryInstructions?: string
    ): Promise<PoolDropWindow | null> => {
      const pool = pools.find((p) => p.id === poolId);
      if (!pool) return null;

      setIsSyncingMcp(true);
      try {
        await invokeTool("food", "get_payment_options", {
          cartTotalINR: pool.orders[0]?.finalPayableINR ?? pool.currentBatchValueINR,
          splitMode: "squad_upi_split",
        });

        const placeRes = await invokeTool("food", "place_food_order", {
          addressId: pool.gateId,
          paymentMethod,
          deliveryInstructions:
            deliveryInstructions ||
            `One-handoff Squad Crate at ${pool.gateName}`,
          poolWindowId: pool.id,
        });

        const placedOrder = placeRes.data?.order as
          | { orderId?: string; riderName?: string; etaMinutes?: number }
          | undefined;
        const orderId = placedOrder?.orderId ?? `SWG-POOL-${Date.now().toString().slice(-4)}`;

        await invokeTool("food", "track_food_order", { orderId });

        return await patchPool(poolId, {
          action: "checkout",
          orderId,
          paymentMethod,
          riderName: placedOrder?.riderName,
          etaMinutes: placedOrder?.etaMinutes ?? 18,
        });
      } finally {
        setIsSyncingMcp(false);
      }
    },
    [invokeTool, patchPool, pools]
  );

  return (
    <PoolContext.Provider
      value={{
        pools,
        isLoading,
        isSyncingMcp,
        paidStudentIdsByPool,
        syncStepsByPool,
        couponReportsByPool,
        refreshPools,
        getPool,
        fetchPoolById,
        createNewPool,
        updateStudentItem,
        simulateRoommateJoin,
        toggleUpiPaid,
        toggleStudentCollected,
        syncPoolToSwiggyMcp,
        checkoutPoolViaSwiggyMcp,
      }}
    >
      {children}
    </PoolContext.Provider>
  );
}

export function usePoolStore(): PoolContextValue {
  const ctx = useContext(PoolContext);
  if (!ctx) {
    throw new Error("usePoolStore must be used within a PoolProvider");
  }
  return ctx;
}
