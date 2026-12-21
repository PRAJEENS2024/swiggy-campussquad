"use client";

import React, { createContext, useContext, useMemo, useState } from "react";
import {
  CAMPUSES,
  DEFAULT_VERIFIED_STUDENT,
  SECE_BOYS_HOSTEL_ID,
  SECE_CAMPUS,
  SECE_GIRLS_HOSTEL_ID,
} from "@/data/campuses";
import { useSwiggyMcp } from "@/context/McpTraceContext";
import {
  formatHostelDropPoint,
  type Campus,
  type HostelBlock,
  type HostelGate,
  type HostelType,
  type McpExecutionMode,
  type VerifiedStudent,
} from "@/types/campus";
import type { McpToolCallTrace } from "@/types/mcp";

interface CampusContextValue {
  campuses: Campus[];
  selectedCampus: Campus;
  selectedGate: HostelGate;
  selectedHostel: HostelType;
  selectedBlock: HostelBlock;
  dropPointLabel: string;
  student: VerifiedStudent;
  mcpMode: McpExecutionMode;
  mcpTraces: McpToolCallTrace[];
  isGateModalOpen: boolean;
  isMcpDrawerOpen: boolean;
  selectHostelAndBlock: (hostel: HostelType, block: HostelBlock) => void;
  setSelectedHostel: (hostel: HostelType) => void;
  setSelectedBlock: (block: HostelBlock) => void;
  selectCampusAndGate: (
    campusId: string,
    gateId?: string,
    hostelBlock?: string
  ) => void;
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
      campusId: "sece-coimbatore",
      gateHint: "Boys Hostel · Block A",
    },
    responseSummary:
      "Resolved Boys Hostel & Girls Hostel (Blocks A–F) for Sri Eshwar College of Engineering.",
    responsePayload: {
      verifiedGateId: SECE_BOYS_HOSTEL_ID,
      deliveryNote: "Batched crate drop at SECE Boys Hostel · Block A",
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
    responseSummary:
      "Applied HOSTELNIGHT50 (-₹110) + Student Rewards zero-fee batching.",
    responsePayload: {
      couponCode: "HOSTELNIGHT50",
      discountINR: 110,
      deliveryFeeWaivedINR: 45,
    },
  },
];

const CampusContext = createContext<CampusContextValue | undefined>(undefined);

function resolveHostelFromGateId(gateId?: string): HostelType {
  return gateId === SECE_GIRLS_HOSTEL_ID ? "girls" : "boys";
}

function resolveGateId(hostel: HostelType): string {
  return hostel === "girls" ? SECE_GIRLS_HOSTEL_ID : SECE_BOYS_HOSTEL_ID;
}

export function CampusProvider({ children }: { children: React.ReactNode }) {
  const {
    mode: mcpMode,
    setMode: setMcpMode,
    toggleMode: toggleMcpMode,
    isDrawerOpen: isMcpDrawerOpen,
    setDrawerOpen: setMcpDrawerOpen,
  } = useSwiggyMcp();

  // Single exclusive campus: Sri Eshwar College of Engineering
  const selectedCampus = SECE_CAMPUS;

  const [selectedHostel, setSelectedHostelState] = useState<HostelType>("boys");
  const [selectedBlock, setSelectedBlockState] = useState<HostelBlock>("A");
  const [student, setStudent] = useState<VerifiedStudent>(
    DEFAULT_VERIFIED_STUDENT
  );
  const [mcpTraces, setMcpTraces] = useState<McpToolCallTrace[]>(INITIAL_TRACES);
  const [isGateModalOpen, setGateModalOpen] = useState<boolean>(false);

  const selectedGate = useMemo(
    () =>
      selectedCampus.gates.find((g) => g.id === resolveGateId(selectedHostel)) ??
      selectedCampus.gates[0],
    [selectedCampus, selectedHostel]
  );

  const dropPointLabel = useMemo(
    () => formatHostelDropPoint(selectedHostel, selectedBlock),
    [selectedHostel, selectedBlock]
  );

  const selectHostelAndBlock = (hostel: HostelType, block: HostelBlock) => {
    const gateId = resolveGateId(hostel);
    const label = formatHostelDropPoint(hostel, block);
    setSelectedHostelState(hostel);
    setSelectedBlockState(block);
    setStudent((prev) => ({
      ...prev,
      campusId: SECE_CAMPUS.id,
      gateId,
      hostelType: hostel,
      blockCode: block,
      hostelBlock: label,
    }));
  };

  const setSelectedHostel = (hostel: HostelType) => {
    selectHostelAndBlock(hostel, selectedBlock);
  };

  const setSelectedBlock = (block: HostelBlock) => {
    selectHostelAndBlock(selectedHostel, block);
  };

  const selectCampusAndGate = (
    _campusId: string,
    gateId?: string,
    hostelBlock?: string
  ) => {
    const hostel = resolveHostelFromGateId(gateId);
    const matchedBlock = hostelBlock?.match(/([A-F])$/i)?.[1]?.toUpperCase();
    const block =
      matchedBlock &&
      ["A", "B", "C", "D", "E", "F"].includes(matchedBlock)
        ? (matchedBlock as HostelBlock)
        : selectedBlock;
    selectHostelAndBlock(hostel, block);
  };

  const updateStudentIdentity = (updates: Partial<VerifiedStudent>) => {
    setStudent((prev) => ({
      ...prev,
      ...updates,
      campusId: SECE_CAMPUS.id,
    }));
  };

  const addMcpTrace = (trace: McpToolCallTrace) => {
    setMcpTraces((prev) => [trace, ...prev].slice(0, 25));
  };

  const clearMcpTraces = () => setMcpTraces([]);

  return (
    <CampusContext.Provider
      value={{
        campuses: CAMPUSES,
        selectedCampus,
        selectedGate,
        selectedHostel,
        selectedBlock,
        dropPointLabel,
        student,
        mcpMode,
        mcpTraces,
        isGateModalOpen,
        isMcpDrawerOpen,
        selectHostelAndBlock,
        setSelectedHostel,
        setSelectedBlock,
        selectCampusAndGate,
        updateStudentIdentity,
        setMcpMode,
        toggleMcpMode,
        addMcpTrace,
        clearMcpTraces,
        setGateModalOpen,
        setMcpDrawerOpen,
      }}
    >
      {children}
    </CampusContext.Provider>
  );
}

export function useCampus(): CampusContextValue {
  const ctx = useContext(CampusContext);
  if (!ctx) {
    throw new Error("useCampus must be used inside CampusProvider");
  }
  return ctx;
}
