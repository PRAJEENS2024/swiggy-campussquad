"use client";

import React, { createContext, useContext, useMemo, useState } from "react";
import { CAMPUSES, DEFAULT_VERIFIED_STUDENT } from "@/data/campuses";
import { useSwiggyMcp } from "@/context/McpTraceContext";
import type {
  Campus,
  HostelGate,
  McpExecutionMode,
  VerifiedStudent,
} from "@/types/campus";
import type { McpToolCallTrace } from "@/types/mcp";

interface CampusContextValue {
  campuses: Campus[];
  selectedCampus: Campus;
  selectedGate: HostelGate;
  student: VerifiedStudent;
  mcpMode: McpExecutionMode;
  mcpTraces: McpToolCallTrace[];
  isGateModalOpen: boolean;
  isMcpDrawerOpen: boolean;
  selectCampusAndGate: (campusId: string, gateId?: string, hostelBlock?: string) => void;
  updateStudentIdentity: (updates: Partial<VerifiedStudent>) => void;
  setMcpMode: (mode: McpExecutionMode) => void;
  toggleMcpMode: () => void;
  addMcpTrace: (trace: McpToolCallTrace) => void;
  clearMcpTraces: () => void;
  setGateModalOpen: (open: boolean) => void;
  setMcpDrawerOpen: (open: boolean) => void;
}

const INITIAL_TRACES: McpToolCallTrace[] = [
  {
    id: "trace-init-1",
    requestId: "req_cp_01",
    server: "food",
    endpointUrl: "https://mcp.swiggy.com/food",
    toolName: "get_addresses",
    mode: "sandbox",
    status: "success",
    startedAtIso: "2026-12-16T14:40:02.000Z",
    latencyMs: 118,
    requestPayload: {
      campusId: "iitb",
      gateHint: "Hostel 10 & 11 Drop Point",
    },
    responseSummary: "Resolved 3 verified campus hostel drop gates for IIT Bombay.",
    responsePayload: {
      verifiedGateId: "iitb-h10-gate",
      deliveryNote: "Batched crate drop at Hostel 10 security bay",
    },
  },
  {
    id: "trace-init-2",
    requestId: "req_cp_02",
    server: "food",
    endpointUrl: "https://mcp.swiggy.com/food",
    toolName: "fetch_food_coupons",
    mode: "sandbox",
    status: "success",
    startedAtIso: "2026-12-16T14:40:04.000Z",
    latencyMs: 142,
    requestPayload: {
      cartTotalINR: 655,
      studentRewardsActive: true,
    },
    responseSummary: "Applied HOSTELNIGHT50 (-₹110) + Student Rewards zero-fee batching.",
    responsePayload: {
      couponCode: "HOSTELNIGHT50",
      discountINR: 110,
      deliveryFeeWaivedINR: 45,
    },
  },
];

const CampusContext = createContext<CampusContextValue | undefined>(undefined);

export function CampusProvider({ children }: { children: React.ReactNode }) {
  const {
    mode: mcpMode,
    setMode: setMcpMode,
    toggleMode: toggleMcpMode,
    isDrawerOpen: isMcpDrawerOpen,
    setDrawerOpen: setMcpDrawerOpen,
  } = useSwiggyMcp();
  const [selectedCampusId, setSelectedCampusId] = useState<string>(CAMPUSES[0].id);
  const [selectedGateId, setSelectedGateId] = useState<string>(CAMPUSES[0].gates[0].id);
  const [student, setStudent] = useState<VerifiedStudent>(DEFAULT_VERIFIED_STUDENT);
  const [mcpTraces, setMcpTraces] = useState<McpToolCallTrace[]>(INITIAL_TRACES);
  const [isGateModalOpen, setGateModalOpen] = useState<boolean>(false);

  const selectedCampus = useMemo(
    () => CAMPUSES.find((c) => c.id === selectedCampusId) ?? CAMPUSES[0],
    [selectedCampusId]
  );

  const selectedGate = useMemo(
    () =>
      selectedCampus.gates.find((g) => g.id === selectedGateId) ??
      selectedCampus.gates[0],
    [selectedCampus, selectedGateId]
  );

  const selectCampusAndGate = (
    campusId: string,
    gateId?: string,
    hostelBlock?: string
  ) => {
    const campus = CAMPUSES.find((c) => c.id === campusId) ?? CAMPUSES[0];
    const gate =
      (gateId ? campus.gates.find((g) => g.id === gateId) : undefined) ??
      campus.gates[0];

    setSelectedCampusId(campus.id);
    setSelectedGateId(gate.id);
    setStudent((prev) => ({
      ...prev,
      campusId: campus.id,
      gateId: gate.id,
      hostelBlock: hostelBlock ?? gate.hostelBlocks[0] ?? prev.hostelBlock,
    }));
  };

  const updateStudentIdentity = (updates: Partial<VerifiedStudent>) => {
    setStudent((prev) => ({ ...prev, ...updates }));
  };

  const addMcpTrace = (trace: McpToolCallTrace) => {
    setMcpTraces((prev) => [trace, ...prev].slice(0, 50));
  };

  const clearMcpTraces = () => {
    setMcpTraces([]);
  };

  const value: CampusContextValue = {
    campuses: CAMPUSES,
    selectedCampus,
    selectedGate,
    student,
    mcpMode,
    mcpTraces,
    isGateModalOpen,
    isMcpDrawerOpen,
    selectCampusAndGate,
    updateStudentIdentity,
    setMcpMode,
    toggleMcpMode,
    addMcpTrace,
    clearMcpTraces,
    setGateModalOpen,
    setMcpDrawerOpen,
  };

  return (
    <CampusContext.Provider value={value}>{children}</CampusContext.Provider>
  );
}

export function useCampus(): CampusContextValue {
  const ctx = useContext(CampusContext);
  if (!ctx) {
    throw new Error("useCampus must be used within a CampusProvider");
  }
  return ctx;
}
