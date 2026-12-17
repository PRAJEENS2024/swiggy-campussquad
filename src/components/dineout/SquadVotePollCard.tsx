"use client";

import React, { useState } from "react";
import { motion } from "framer-motion";
import { CheckCircle2, MessageSquareQuote, UserPlus, Vote } from "lucide-react";
import { useCampus } from "@/context/CampusContext";
import { useOutingStore } from "@/context/OutingContext";
import { cn, formatINR } from "@/lib/utils";
import type { SquadOutingSession } from "@/types/dineout";
import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";

interface SquadVotePollCardProps {
  outing: SquadOutingSession;
}

export function SquadVotePollCard({ outing }: SquadVotePollCardProps) {
  const { student } = useCampus();
  const { castVote, simulateSquadVotes } = useOutingStore();
  const [isSimulating, setIsSimulating] = useState(false);
  const [isVotingId, setIsVotingId] = useState<string | null>(null);

  const totalVotes = outing.votes.length;
  const myVote = outing.votes.find((v) => v.studentId === student.id);
  const isLocked = outing.status !== "voting";

  const handleVote = async (venueId: string) => {
    setIsVotingId(venueId);
    try {
      await castVote(outing.id, venueId, "veg");
    } finally {
      setIsVotingId(null);
    }
  };

  const handleSimulate = async () => {
    setIsSimulating(true);
    try {
      await simulateSquadVotes(outing.id, 4);
    } finally {
      setIsSimulating(false);
    }
  };

  const recentQuips = outing.votes.filter((v) => v.quip).slice(-4).reverse();

  return (
    <Card className="p-5 space-y-4 border-[#5B3DF5]/20 bg-white shadow-sm">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <div className="flex items-center gap-2">
            <Vote className="h-4 w-4 text-[#5B3DF5]" />
            <h2 className="font-display text-lg font-extrabold text-[#0F1117]">
              Live Squad Poll ({totalVotes}/{outing.partySize} Voted)
            </h2>
          </div>
          <p className="mt-0.5 text-xs text-[#4B5563]">
            Tap any shortlisted spot to cast or switch your vote.
          </p>
        </div>

        <Button
          type="button"
          variant="dineout"
          size="sm"
          disabled={isLocked}
          isLoading={isSimulating}
          onClick={() => void handleSimulate()}
        >
          <UserPlus className="h-4 w-4" />
          Simulate Squad Votes (+4 Peers)
        </Button>
      </div>

      {/* Poll Options */}
      <div className="space-y-3">
        {outing.shortlistedVenues.map((venue) => {
          const votesForVenue = outing.votes.filter(
            (v) => v.venueId === venue.restaurantId
          );
          const count = votesForVenue.length;
          const pct =
            totalVotes > 0 ? Math.round((count / totalVotes) * 100) : 0;
          const isLeader = outing.winningVenueId === venue.restaurantId;
          const isMyPick = myVote?.venueId === venue.restaurantId;

          return (
            <button
              key={venue.restaurantId}
              type="button"
              disabled={isLocked || isVotingId !== null}
              onClick={() => void handleVote(venue.restaurantId)}
              className={cn(
                "w-full rounded-2xl border p-4 text-left transition cursor-pointer disabled:cursor-default",
                isLeader
                  ? "border-[#5B3DF5] bg-[#F3F0FF]/70 shadow-xs"
                  : "border-[#E5E7EB] bg-[#FAFAFA] hover:border-[#5B3DF5]/45"
              )}
            >
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="flex items-center gap-2 min-w-0">
                  <span className="font-display text-sm font-extrabold text-[#1B1E24] truncate">
                    {venue.name}
                  </span>
                  {isLeader && (
                    <Badge variant="dineout" className="text-[10px]">
                      Leading
                    </Badge>
                  )}
                  {isMyPick && (
                    <Badge variant="savings" className="text-[10px]">
                      <CheckCircle2 className="h-3 w-3" />
                      Your Vote
                    </Badge>
                  )}
                </div>

                <div className="flex items-center gap-2 shrink-0 text-xs">
                  <span className="font-bold text-[#147A53]">
                    {formatINR(venue.costBreakdown.netPerHeadINR)}/head
                  </span>
                  <span className="font-mono font-extrabold text-[#6C47FF]">
                    {count} ({pct}%)
                  </span>
                </div>
              </div>

              <div className="mt-2.5 h-2.5 w-full overflow-hidden rounded-full bg-[#E5E7EB]">
                <motion.div
                  initial={{ width: 0 }}
                  animate={{ width: `${pct}%` }}
                  transition={{ type: "spring", stiffness: 180, damping: 24 }}
                  className={cn(
                    "h-full rounded-full",
                    isLeader
                      ? "bg-gradient-to-r from-[#5B3DF5] to-[#7C3AED]"
                      : "bg-[#5B3DF5]/45"
                  )}
                />
              </div>

              {votesForVenue.length > 0 && (
                <p className="mt-2 text-[11px] text-[#535665]">
                  Voted by{" "}
                  {votesForVenue.map((v) => v.studentName).join(", ")}
                </p>
              )}
            </button>
          );
        })}
      </div>

      {/* Peer Quips Feed */}
      {recentQuips.length > 0 && (
        <div className="rounded-2xl border border-[#ECE7E2] bg-[#FFFDFB] p-3.5 space-y-2">
          <div className="flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-wider text-[#535665]">
            <MessageSquareQuote className="h-3.5 w-3.5 text-[#6C47FF]" />
            <span>Squad Pulse Notes</span>
          </div>
          <div className="space-y-1.5">
            {recentQuips.map((v) => (
              <div
                key={v.id}
                className="flex items-start justify-between gap-2 text-xs"
              >
                <p className="text-[#1B1E24]">
                  <strong className="text-[#6C47FF]">{v.studentName}</strong>{" "}
                  <span className="text-[#535665]">({v.roomNumber}):</span>{" "}
                  &ldquo;{v.quip}&rdquo;
                </p>
                <Badge variant={v.dietaryTag} className="shrink-0 text-[9px]">
                  {v.dietaryTag}
                </Badge>
              </div>
            ))}
          </div>
        </div>
      )}
    </Card>
  );
}
