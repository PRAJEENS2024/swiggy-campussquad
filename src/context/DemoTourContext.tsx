"use client";

import React, {
  createContext,
  useCallback,
  useContext,
  useState,
} from "react";
import { useRouter } from "next/navigation";
import { useSwiggyMcp } from "@/context/McpTraceContext";
import { useOutingStore } from "@/context/OutingContext";
import { usePoolStore } from "@/context/PoolContext";
import { useToast } from "@/context/ToastContext";
import type { DemoTourStep } from "@/types/impact";

export const JUDGE_DEMO_STEPS: DemoTourStep[] = [
  {
    stepNumber: 1,
    id: "campus-hub",
    title: "Campus Hub & Gate Selector",
    route: "/",
    presenterCue:
      "Select a verified Indian campus & hostel drop gate, showing live pools, Student Rewards, and Sandbox/Live MCP mode.",
    mcpToolsHighlighted: ["get_addresses", "fetch_food_coupons"],
    durationHint: "20s",
  },
  {
    stepNumber: 2,
    id: "pool-roommate-join",
    title: "Hostel Pool-Drop & Roommate Join",
    route: "/pool/pool-late-night-study",
    presenterCue:
      "Click 'Simulate Roommate Join (+1 Peer)' to watch MOV cross ₹499+/₹799+ and drop everyone's per-head cost.",
    mcpToolsHighlighted: ["get_restaurant_menu", "search_restaurants"],
    durationHint: "30s",
  },
  {
    stepNumber: 3,
    id: "pool-mcp-checkout",
    title: "Live Swiggy Food MCP Optimizer & Checkout",
    route: "/pool/pool-late-night-study",
    presenterCue:
      "Run 'Sync & Optimize via MCP' then 'Lock Pool & Checkout' to show real-time cart sync, pro-rata UPI split, and Gate OTP.",
    mcpToolsHighlighted: [
      "flush_food_cart",
      "update_food_cart",
      "fetch_food_coupons",
      "apply_food_coupon",
      "place_food_order",
      "track_food_order",
    ],
    durationHint: "35s",
  },
  {
    stepNumber: 4,
    id: "dineout-concierge-vote",
    title: "Squad Dineout AI Planner & Voting",
    route: "/dineout",
    presenterCue:
      "Use the NL prompt preset, launch a Squad Poll, and click 'Simulate Squad Votes (+4 Peers)' to lock a winning Dineout table.",
    mcpToolsHighlighted: [
      "search_restaurants_dineout",
      "get_available_slots",
      "book_table",
      "get_booking_status",
    ],
    durationHint: "30s",
  },
  {
    stepNumber: 5,
    id: "stay-in-flip",
    title: "Stay-In Hostel Party Flip",
    route: "/dineout/outing-block-b-bday",
    presenterCue:
      "Demonstrate weather/plan-change resilience: click 'Stay-In Hostel Party Flip' to convert 8 Dineout friends into a live Food Pool-Drop.",
    mcpToolsHighlighted: ["search_restaurants", "update_food_cart"],
    durationHint: "25s",
  },
  {
    stepNumber: 6,
    id: "impact-mcp-inspector",
    title: "Unit-Economics Impact & Live MCP Inspector",
    route: "/impact",
    presenterCue:
      "Adjust campus sliders for National Scale ROI, inspect the 5→1 Rider Gate-Batching diagram, and open the MCP Trace Drawer.",
    mcpToolsHighlighted: ["tools/call (JSON-RPC 2.0)"],
    durationHint: "30s",
  },
];

interface DemoTourContextValue {
  steps: DemoTourStep[];
  currentStepIndex: number;
  currentStep: DemoTourStep;
  isTourOpen: boolean;
  isResetting: boolean;
  setTourOpen: (open: boolean) => void;
  startTour: () => void;
  goToStep: (index: number) => void;
  nextStep: () => void;
  prevStep: () => void;
  resetDemoEnvironment: () => Promise<void>;
}

const DemoTourContext = createContext<DemoTourContextValue | undefined>(
  undefined
);

export function DemoTourProvider({
  children,
}: {
  children: React.ReactNode;
}) {
  const router = useRouter();
  const { refreshPools } = usePoolStore();
  const { refreshOutings } = useOutingStore();
  const { clearTraces } = useSwiggyMcp();
  const { showToast } = useToast();

  const [currentStepIndex, setCurrentStepIndex] = useState<number>(0);
  const [isTourOpen, setTourOpen] = useState<boolean>(false);
  const [isResetting, setIsResetting] = useState<boolean>(false);

  const currentStep = JUDGE_DEMO_STEPS[currentStepIndex] ?? JUDGE_DEMO_STEPS[0];

  const goToStep = useCallback(
    (index: number) => {
      const clamped = Math.max(
        0,
        Math.min(JUDGE_DEMO_STEPS.length - 1, index)
      );
      setCurrentStepIndex(clamped);
      setTourOpen(true);
      const target = JUDGE_DEMO_STEPS[clamped];
      if (target) {
        router.push(target.route);
      }
    },
    [router]
  );

  const startTour = useCallback(() => {
    goToStep(0);
  }, [goToStep]);

  const nextStep = useCallback(() => {
    goToStep(currentStepIndex + 1);
  }, [currentStepIndex, goToStep]);

  const prevStep = useCallback(() => {
    goToStep(currentStepIndex - 1);
  }, [currentStepIndex, goToStep]);

  const resetDemoEnvironment = useCallback(async () => {
    setIsResetting(true);
    try {
      const res = await fetch("/api/demo/reset", { method: "POST" });
      if (!res.ok) {
        showToast("Demo reset failed", {
          description: "Could not restore server state.",
          tone: "error",
        });
        return;
      }

      clearTraces();
      await Promise.all([refreshPools(), refreshOutings()]);
      setCurrentStepIndex(0);
      showToast("Demo Environment Reset", {
        description:
          "Seeded pools, squad outings, and Swiggy MCP sandbox restored.",
        tone: "success",
      });
    } finally {
      setIsResetting(false);
    }
  }, [clearTraces, refreshOutings, refreshPools, showToast]);

  return (
    <DemoTourContext.Provider
      value={{
        steps: JUDGE_DEMO_STEPS,
        currentStepIndex,
        currentStep,
        isTourOpen,
        isResetting,
        setTourOpen,
        startTour,
        goToStep,
        nextStep,
        prevStep,
        resetDemoEnvironment,
      }}
    >
      {children}
    </DemoTourContext.Provider>
  );
}

export function useDemoTour(): DemoTourContextValue {
  const ctx = useContext(DemoTourContext);
  if (!ctx) {
    throw new Error("useDemoTour must be used within a DemoTourProvider");
  }
  return ctx;
}
