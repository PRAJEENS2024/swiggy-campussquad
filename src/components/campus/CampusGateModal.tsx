"use client";

import React, { useEffect, useState } from "react";
import {
  Building2,
  CheckCircle2,
  Clock,
  GraduationCap,
  MapPin,
  ShieldCheck,
} from "lucide-react";
import { useCampus } from "@/context/CampusContext";
import { studentVerificationSchema } from "@/lib/schemas/campus-schemas";
import { cn } from "@/lib/utils";
import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { Modal } from "@/components/ui/Drawer";
import { SwiggyPinMark } from "@/components/brand/SwiggyLogo";

export function CampusGateModal() {
  const {
    campuses,
    selectedCampus,
    selectedGate,
    student,
    isGateModalOpen,
    setGateModalOpen,
    selectCampusAndGate,
    updateStudentIdentity,
  } = useCampus();

  const [draftCampusId, setDraftCampusId] = useState(selectedCampus.id);
  const [draftGateId, setDraftGateId] = useState(selectedGate.id);
  const [draftHostelBlock, setDraftHostelBlock] = useState(student.hostelBlock);
  const [draftName, setDraftName] = useState(student.name);
  const [draftEmail, setDraftEmail] = useState(student.collegeEmail);
  const [draftRoll, setDraftRoll] = useState(student.rollNumber);
  const [formError, setFormError] = useState<string | null>(null);

  useEffect(() => {
    if (isGateModalOpen) {
      setDraftCampusId(selectedCampus.id);
      setDraftGateId(selectedGate.id);
      setDraftHostelBlock(student.hostelBlock);
      setDraftName(student.name);
      setDraftEmail(student.collegeEmail);
      setDraftRoll(student.rollNumber);
      setFormError(null);
    }
  }, [isGateModalOpen, selectedCampus, selectedGate, student]);

  const activeCampusObj =
    campuses.find((c) => c.id === draftCampusId) ?? campuses[0];
  const activeGateObj =
    activeCampusObj.gates.find((g) => g.id === draftGateId) ??
    activeCampusObj.gates[0];

  const handleCampusPick = (campusId: string) => {
    const nextCampus = campuses.find((c) => c.id === campusId) ?? campuses[0];
    const nextGate = nextCampus.gates[0];
    setDraftCampusId(nextCampus.id);
    setDraftGateId(nextGate.id);
    setDraftHostelBlock(nextGate.hostelBlocks[0] ?? "Main Hostel");
    setDraftEmail(
      `${draftName.split(" ")[0]?.toLowerCase() || "student"}@${nextCampus.emailDomain}`
    );
    setFormError(null);
  };

  const handleGatePick = (gateId: string) => {
    const nextGate =
      activeCampusObj.gates.find((g) => g.id === gateId) ??
      activeCampusObj.gates[0];
    setDraftGateId(nextGate.id);
    setDraftHostelBlock(nextGate.hostelBlocks[0] ?? draftHostelBlock);
  };

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();

    const parsed = studentVerificationSchema.safeParse({
      name: draftName,
      collegeEmail: draftEmail,
      rollNumber: draftRoll,
      campusId: draftCampusId,
      gateId: activeGateObj.id,
      hostelBlock: draftHostelBlock,
    });

    if (!parsed.success) {
      setFormError(parsed.error.issues[0]?.message ?? "Check your student details");
      return;
    }

    selectCampusAndGate(draftCampusId, activeGateObj.id, draftHostelBlock);
    updateStudentIdentity({
      name: parsed.data.name,
      collegeEmail: parsed.data.collegeEmail,
      rollNumber: parsed.data.rollNumber,
      hostelBlock: parsed.data.hostelBlock,
      isVerified: true,
      hasSwiggyStudentRewards: true,
    });
    setGateModalOpen(false);
  };

  return (
    <Modal
      isOpen={isGateModalOpen}
      onClose={() => setGateModalOpen(false)}
      title="Campus Gate & Student ID"
      subtitle="Switch your college drop point and verify your academic email for Student Rewards."
    >
      <form onSubmit={handleSave} className="space-y-5">
        {/* Official Swiggy Student Rewards Banner */}
        <div className="surface-obsidian flex items-center justify-between gap-3 rounded-2xl p-3.5 text-white">
          <div className="flex items-center gap-2.5">
            <SwiggyPinMark size={30} />
            <div>
              <p className="font-display text-xs font-extrabold tracking-tight">
                Swiggy Student Rewards Active
              </p>
              <p className="text-[11px] text-white/70">
                {student.rewardTier} • Zero-fee Pool-Drops &amp; DineCash
              </p>
            </div>
          </div>
          <Badge variant="savings" className="text-[10px]">
            <ShieldCheck className="h-3 w-3" />
            Verified .ac.in
          </Badge>
        </div>

        {/* Campus Picker */}
        <div>
          <label className="mb-2 block text-xs font-bold uppercase tracking-wider text-[#535665]">
            1. Select Campus
          </label>
          <div className="grid grid-cols-2 gap-2.5">
            {campuses.map((campus) => {
              const selected = campus.id === draftCampusId;
              return (
                <button
                  key={campus.id}
                  type="button"
                  aria-pressed={selected}
                  onClick={() => handleCampusPick(campus.id)}
                  className={cn(
                    "rounded-2xl border p-3 text-left transition cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#FF5200]",
                    selected
                      ? "border-[#FF5200] bg-[#FFF1E8] shadow-xs"
                      : "border-[#0F1117]/10 bg-white hover:border-[#FF5200]/45"
                  )}
                >
                  <div className="flex items-center justify-between gap-1">
                    <span className="font-display text-sm font-extrabold text-[#0F1117]">
                      {campus.shortName}
                    </span>
                    {selected && (
                      <CheckCircle2 className="h-4 w-4 text-[#FF5200]" />
                    )}
                  </div>
                  <p className="mt-0.5 text-[11px] text-[#535665]">
                    {campus.city} • {campus.activeStudentCount.toLocaleString("en-IN")} students
                  </p>
                </button>
              );
            })}
          </div>
        </div>

        {/* Gate Picker */}
        <div>
          <label className="mb-2 block text-xs font-bold uppercase tracking-wider text-[#535665]">
            2. Hostel Drop Gate
          </label>
          <div className="space-y-2">
            {activeCampusObj.gates.map((gate) => {
              const selected = gate.id === activeGateObj.id;
              return (
                <button
                  key={gate.id}
                  type="button"
                  aria-pressed={selected}
                  onClick={() => handleGatePick(gate.id)}
                  className={cn(
                    "flex w-full items-center justify-between gap-3 rounded-2xl border p-3 text-left transition cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#FF5200]",
                    selected
                      ? "border-[#FF5200] bg-[#FFF1E8]/70 shadow-xs"
                      : "border-[#0F1117]/10 bg-white hover:border-[#FF5200]/45"
                  )}
                >
                  <div className="min-w-0">
                    <div className="flex items-center gap-1.5">
                      <MapPin className="h-3.5 w-3.5 shrink-0 text-[#FC8019]" />
                      <span className="truncate text-sm font-semibold text-[#1B1E24]">
                        {gate.name}
                      </span>
                    </div>
                    <p className="mt-0.5 truncate text-xs text-[#535665]">
                      {gate.landmark}
                    </p>
                  </div>
                  <div className="shrink-0 text-right">
                    <Badge variant="savings" className="text-[11px]">
                      <Clock className="h-3 w-3" />
                      {gate.batchedWaitMinutes}m drop
                    </Badge>
                    <p className="mt-1 text-[11px] text-[#535665]">
                      {gate.activePoolsCount} active pools
                    </p>
                  </div>
                </button>
              );
            })}
          </div>
        </div>

        {/* Hostel Block Picker */}
        <div>
          <label className="mb-2 block text-xs font-bold uppercase tracking-wider text-[#535665]">
            3. Hostel Block
          </label>
          <div className="flex flex-wrap gap-2">
            {activeGateObj.hostelBlocks.map((block) => (
              <button
                key={block}
                type="button"
                aria-pressed={draftHostelBlock === block}
                onClick={() => setDraftHostelBlock(block)}
                className={cn(
                  "inline-flex items-center gap-1.5 rounded-full border px-3 py-1 text-xs font-semibold transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#FC8019] cursor-pointer",
                  draftHostelBlock === block
                    ? "border-[#1B1E24] bg-[#1B1E24] text-white"
                    : "border-[#ECE7E2] bg-white text-[#535665] hover:border-[#1B1E24]/40"
                )}
              >
                <Building2 className="h-3 w-3" />
                {block}
              </button>
            ))}
          </div>
        </div>

        {/* Verified Academic Email & Roll */}
        <div className="rounded-2xl border border-[#1BA672]/25 bg-[#E8F8F1]/60 p-4 space-y-3">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <GraduationCap className="h-4 w-4 text-[#1BA672]" />
              <span className="text-xs font-bold text-[#147A53]">
                Swiggy Student Rewards Verification
              </span>
            </div>
            <Badge variant="savings">
              <ShieldCheck className="h-3 w-3" />
              Verified Tier
            </Badge>
          </div>

          <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2">
            <div>
              <label
                htmlFor="student-name-input"
                className="mb-1 block text-[11px] font-semibold text-[#535665]"
              >
                Student Name
              </label>
              <input
                id="student-name-input"
                type="text"
                value={draftName}
                onChange={(e) => setDraftName(e.target.value)}
                className="w-full rounded-xl border border-[#ECE7E2] bg-white px-3 py-2 text-xs font-medium text-[#1B1E24] focus:border-[#FC8019] focus:outline-none focus:ring-2 focus:ring-[#FC8019]/25"
                placeholder="Arjun Sharma"
              />
            </div>
            <div>
              <label
                htmlFor="student-roll-input"
                className="mb-1 block text-[11px] font-semibold text-[#535665]"
              >
                Roll / Reg Number
              </label>
              <input
                id="student-roll-input"
                type="text"
                value={draftRoll}
                onChange={(e) => setDraftRoll(e.target.value)}
                className="w-full rounded-xl border border-[#ECE7E2] bg-white px-3 py-2 text-xs font-medium text-[#1B1E24] focus:border-[#FC8019] focus:outline-none focus:ring-2 focus:ring-[#FC8019]/25"
                placeholder="22B090412"
              />
            </div>
          </div>

          <div>
            <label
              htmlFor="student-email-input"
              className="mb-1 block text-[11px] font-semibold text-[#535665]"
            >
              College Email (.ac.in / .edu.in / .edu)
            </label>
            <input
              id="student-email-input"
              type="email"
              value={draftEmail}
              onChange={(e) => setDraftEmail(e.target.value)}
              className="w-full rounded-xl border border-[#ECE7E2] bg-white px-3 py-2 text-xs font-medium text-[#1B1E24] focus:border-[#FC8019] focus:outline-none focus:ring-2 focus:ring-[#FC8019]/25"
              placeholder={`student@${activeCampusObj.emailDomain}`}
            />
          </div>
        </div>

        {formError && (
          <p className="rounded-xl border border-red-200 bg-red-50 px-3 py-2 text-xs font-semibold text-red-700">
            {formError}
          </p>
        )}

        <div className="flex items-center justify-end gap-2 pt-1">
          <Button
            type="button"
            variant="ghost"
            onClick={() => setGateModalOpen(false)}
          >
            Cancel
          </Button>
          <Button type="submit" variant="primary">
            Apply Gate & Verify ID
          </Button>
        </div>
      </form>
    </Modal>
  );
}
