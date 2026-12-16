"use client";

import React, { useState } from "react";
import { Building2, Crown, UserPlus, Users } from "lucide-react";
import { usePoolStore } from "@/context/PoolContext";
import { formatINR } from "@/lib/utils";
import type { PoolDropWindow, PoolOrderItem } from "@/types/pool";
import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";

interface SharedPoolCartListProps {
  pool: PoolDropWindow;
}

export function SharedPoolCartList({ pool }: SharedPoolCartListProps) {
  const { simulateRoommateJoin } = usePoolStore();
  const [isSimulating, setIsSimulating] = useState(false);

  const items = pool.orders[0]?.items ?? [];

  const groupedByStudent = pool.participants.map((participant) => {
    const studentItems: PoolOrderItem[] = items.filter(
      (i) => i.orderedByStudentId === participant.studentId
    );
    const subtotal = studentItems.reduce(
      (sum, i) => sum + i.unitPriceINR * i.quantity,
      0
    );
    return {
      participant,
      items: studentItems,
      subtotal,
    };
  });

  const handleSimulateJoin = async () => {
    setIsSimulating(true);
    try {
      await simulateRoommateJoin(pool.id);
    } finally {
      setIsSimulating(false);
    }
  };

  return (
    <Card warm className="p-5 space-y-4">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <div className="flex items-center gap-2">
            <Users className="h-4 w-4 text-[#FC8019]" />
            <h2 className="font-display text-lg font-extrabold text-[#1B1E24]">
              Shared Squad Crate ({pool.participants.length} Hostellers)
            </h2>
          </div>
          <p className="mt-0.5 text-xs text-[#535665]">
            Grouped by hostel room so rider handoff takes under 3 minutes.
          </p>
        </div>

        <Button
          type="button"
          variant="primary"
          size="sm"
          disabled={pool.status === "dispatched"}
          isLoading={isSimulating}
          onClick={() => void handleSimulateJoin()}
        >
          <UserPlus className="h-4 w-4" />
          Simulate Roommate Join (+1 Peer)
        </Button>
      </div>

      <div className="space-y-3">
        {groupedByStudent.map(({ participant, items: pItems, subtotal }) => (
          <div
            key={participant.studentId}
            className="rounded-2xl border border-[#ECE7E2] bg-white p-3.5 space-y-2"
          >
            <div className="flex items-center justify-between gap-2">
              <div className="flex flex-wrap items-center gap-2">
                <div className="flex h-7 w-7 items-center justify-center rounded-full bg-[#1B1E24] text-[10px] font-bold text-white">
                  {participant.studentName
                    .split(" ")
                    .map((w) => w[0])
                    .join("")
                    .slice(0, 2)}
                </div>
                <span className="font-display text-sm font-bold text-[#1B1E24]">
                  {participant.studentName}
                </span>
                {participant.isCaptain && (
                  <Badge variant="orange" className="px-2 py-0 text-[10px]">
                    <Crown className="h-3 w-3" />
                    Captain
                  </Badge>
                )}
                <span className="inline-flex items-center gap-1 rounded-full bg-[#FFF7F2] px-2 py-0.5 text-[11px] font-medium text-[#535665]">
                  <Building2 className="h-3 w-3 text-[#FC8019]" />
                  {participant.hostelBlock}
                  {participant.roomNumber ? ` • ${participant.roomNumber}` : ""}
                </span>
              </div>

              <span className="font-display text-sm font-extrabold text-[#1B1E24]">
                {formatINR(subtotal)}
              </span>
            </div>

            {pItems.length === 0 ? (
              <p className="text-xs italic text-[#535665]">
                Browsing menu — no items added yet.
              </p>
            ) : (
              <ul className="space-y-1.5 border-t border-[#ECE7E2] pt-2">
                {pItems.map((item) => (
                  <li
                    key={item.id}
                    className="flex items-center justify-between gap-2 text-xs"
                  >
                    <div className="flex items-center gap-2 min-w-0">
                      <Badge
                        variant={item.dietaryTag}
                        className="px-1.5 py-0 text-[9px]"
                      >
                        {item.quantity}×
                      </Badge>
                      <span className="truncate font-medium text-[#1B1E24]">
                        {item.itemName}
                      </span>
                    </div>
                    <span className="shrink-0 font-semibold text-[#535665]">
                      {formatINR(item.unitPriceINR * item.quantity)}
                    </span>
                  </li>
                ))}
              </ul>
            )}
          </div>
        ))}
      </div>
    </Card>
  );
}
