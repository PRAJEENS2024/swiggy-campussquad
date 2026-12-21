"use client";

import React, { useEffect, useState } from "react";
import {
  Building2,
  CheckCircle2,
  ChevronDown,
  Clock,
  GraduationCap,
  MapPin,
  ShieldCheck,
} from "lucide-react";
import {
  HOSTEL_BLOCKS,
  formatHostelDropPoint,
  type HostelBlock,
  type HostelType,
} from "@/types/campus";
import {
  SECE_BOYS_HOSTEL_ID,
  SECE_CAMPUS,
  SECE_GIRLS_HOSTEL_ID,
} from "@/data/campuses";
import { useCampus } from "@/context/CampusContext";
import { studentVerificationSchema } from "@/lib/schemas/campus-schemas";
import { cn } from "@/lib/utils";
import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { Modal } from "@/components/ui/Drawer";
import { SwiggyPinMark } from "@/components/brand/SwiggyLogo";

export function CampusGateModal() {
  const {
    selectedCampus,
    selectedHostel,
    selectedBlock,
    student,
    isGateModalOpen,
    setGateModalOpen,
    selectHostelAndBlock,
    updateStudentIdentity,
  } = useCampus();

  const [draftHostel, setDraftHostel] = useState<HostelType>(selectedHostel);
  const [draftBlock, setDraftBlock] = useState<HostelBlock>(selectedBlock);
  const [draftName, setDraftName] = useState(student.name);
  const [draftEmail, setDraftEmail] = useState(student.collegeEmail);
  const [draftRoll, setDraftRoll] = useState(student.rollNumber);
  const [formError, setFormError] = useState<string | null>(null);

  useEffect(() => {
    if (isGateModalOpen) {
      setDraftHostel(selectedHostel);
      setDraftBlock(selectedBlock);
      setDraftName(student.name);
      setDraftEmail(student.collegeEmail);
      setDraftRoll(student.rollNumber);
      setFormError(null);
    }
  }, [isGateModalOpen, selectedHostel, selectedBlock, student]);

  const activeGateId =
    draftHostel === "boys" ? SECE_BOYS_HOSTEL_ID : SECE_GIRLS_HOSTEL_ID;
  const formattedDropPoint = formatHostelDropPoint(draftHostel, draftBlock);

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();

    const parsed = studentVerificationSchema.safeParse({
      name: draftName,
      collegeEmail: draftEmail,
      rollNumber: draftRoll,
      campusId: SECE_CAMPUS.id,
      gateId: activeGateId,
      hostelType: draftHostel,
      blockCode: draftBlock,
      hostelBlock: formattedDropPoint,
    });

    if (!parsed.success) {
      setFormError(
        parsed.error.issues[0]?.message ?? "Check your student details"
      );
      return;
    }

    selectHostelAndBlock(draftHostel, draftBlock);
    updateStudentIdentity({
      name: parsed.data.name,
      collegeEmail: parsed.data.collegeEmail,
      rollNumber: parsed.data.rollNumber,
      hostelType: draftHostel,
      blockCode: draftBlock,
      hostelBlock: formattedDropPoint,
      isVerified: true,
      hasSwiggyStudentRewards: true,
    });
    setGateModalOpen(false);
  };

  return (
    <Modal
      isOpen={isGateModalOpen}
      onClose={() => setGateModalOpen(false)}
      title="Hostel Drop & Student ID"
      subtitle="Select your hostel and block at Sri Eshwar College of Engineering."
    >
      <form onSubmit={handleSave} className="space-y-5">
        {/* Fixed Campus Identity Banner */}
        <div className="surface-obsidian flex items-center justify-between gap-3 rounded-2xl p-3.5 text-white">
          <div className="flex items-center gap-2.5 min-w-0">
            <SwiggyPinMark size={30} />
            <div className="min-w-0">
              <p className="truncate font-display text-xs font-extrabold tracking-tight">
                {selectedCampus.name}
              </p>
              <p className="text-[11px] text-white/75">
                {selectedCampus.city}, Tamil Nadu • Exclusive Campus Hub
              </p>
            </div>
          </div>
          <Badge variant="savings" className="shrink-0 text-[10px]">
            <ShieldCheck className="h-3 w-3" />
            @sece.ac.in
          </Badge>
        </div>

        {/* 1. Boys Hostel / Girls Hostel Toggle Cards */}
        <div>
          <label className="mb-2 block text-xs font-bold uppercase tracking-wider text-[#535665]">
            1. Select Hostel
          </label>
          <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2">
            {SECE_CAMPUS.gates.map((gate) => {
              const hostelValue: HostelType =
                gate.id === SECE_GIRLS_HOSTEL_ID ? "girls" : "boys";
              const selected = draftHostel === hostelValue;
              return (
                <button
                  key={gate.id}
                  type="button"
                  aria-pressed={selected}
                  onClick={() => {
                    setDraftHostel(hostelValue);
                    setFormError(null);
                  }}
                  className={cn(
                    "flex flex-col justify-between gap-2 rounded-2xl border p-3.5 text-left transition cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#FF5200]",
                    selected
                      ? "border-[#FF5200] bg-[#FFF1E8] shadow-xs"
                      : "border-[#0F1117]/10 bg-white hover:border-[#FF5200]/45"
                  )}
                >
                  <div className="flex items-center justify-between gap-2">
                    <div className="flex items-center gap-1.5 min-w-0">
                      <MapPin
                        className={cn(
                          "h-4 w-4 shrink-0",
                          selected ? "text-[#FF5200]" : "text-[#686B78]"
                        )}
                      />
                      <span className="truncate font-display text-sm font-extrabold text-[#0F1117]">
                        {gate.name}
                      </span>
                    </div>
                    {selected && (
                      <CheckCircle2 className="h-4 w-4 shrink-0 text-[#FF5200]" />
                    )}
                  </div>
                  <p className="text-[11px] leading-snug text-[#535665]">
                    {gate.landmark}
                  </p>
                  <div className="flex items-center justify-between gap-2 pt-0.5">
                    <Badge variant="savings" className="text-[10px]">
                      <Clock className="h-2.5 w-2.5" />
                      {gate.batchedWaitMinutes}m drop
                    </Badge>
                    <span className="text-[11px] font-semibold text-[#535665]">
                      {gate.activePoolsCount} live drops
                    </span>
                  </div>
                </button>
              );
            })}
          </div>
        </div>

        {/* 2. Block Dropdown (A - F) */}
        <div>
          <label
            htmlFor="sece-block-select"
            className="mb-2 block text-xs font-bold uppercase tracking-wider text-[#535665]"
          >
            2. Select Hostel Block (A–F)
          </label>
          <div className="relative">
            <Building2 className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-[#FF5200]" />
            <select
              id="sece-block-select"
              value={draftBlock}
              onChange={(e) => setDraftBlock(e.target.value as HostelBlock)}
              className="w-full appearance-none rounded-xl border border-[#0F1117]/15 bg-white py-2.5 pl-10 pr-10 text-sm font-bold text-[#0F1117] focus:border-[#FF5200] focus:outline-none focus:ring-2 focus:ring-[#FF5200]/20 cursor-pointer"
            >
              {HOSTEL_BLOCKS.map((block) => (
                <option key={block} value={block}>
                  Block {block}
                </option>
              ))}
            </select>
            <ChevronDown className="pointer-events-none absolute right-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-[#535665]" />
          </div>
          <p className="mt-1.5 text-[11px] font-medium text-[#535665]">
            Active drop point:{" "}
            <strong className="text-[#FF5200]">{formattedDropPoint}</strong>
          </p>
        </div>

        {/* 3. Verified Academic Email & Roll */}
        <div className="rounded-2xl border border-[#1BA672]/25 bg-[#E8F8F1]/60 p-4 space-y-3">
          <div className="flex items-center justify-between gap-2">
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
                className="w-full rounded-xl border border-[#ECE7E2] bg-white px-3 py-2 text-xs font-medium text-[#1B1E24] focus:border-[#FF5200] focus:outline-none focus:ring-2 focus:ring-[#FF5200]/25"
                placeholder="Arjun Subramanian"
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
                className="w-full rounded-xl border border-[#ECE7E2] bg-white px-3 py-2 text-xs font-medium text-[#1B1E24] focus:border-[#FF5200] focus:outline-none focus:ring-2 focus:ring-[#FF5200]/25"
                placeholder="22CS104"
              />
            </div>
          </div>

          <div>
            <label
              htmlFor="student-email-input"
              className="mb-1 block text-[11px] font-semibold text-[#535665]"
            >
              College Email (@sece.ac.in)
            </label>
            <input
              id="student-email-input"
              type="email"
              value={draftEmail}
              onChange={(e) => setDraftEmail(e.target.value)}
              className="w-full rounded-xl border border-[#ECE7E2] bg-white px-3 py-2 text-xs font-medium text-[#1B1E24] focus:border-[#FF5200] focus:outline-none focus:ring-2 focus:ring-[#FF5200]/25"
              placeholder="name@sece.ac.in"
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
            Apply Hostel &amp; Block
          </Button>
        </div>
      </form>
    </Modal>
  );
}
