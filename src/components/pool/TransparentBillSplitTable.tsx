"use client";

import React, { useState } from "react";
import { Check, CheckCircle2, Clock, Copy, Receipt } from "lucide-react";
import { usePoolStore } from "@/context/PoolContext";
import { computePoolBillSplit } from "@/lib/pool/bill-splitter";
import { cn, formatINR } from "@/lib/utils";
import type { PoolDropWindow } from "@/types/pool";
import { Badge } from "@/components/ui/Badge";
import { Card } from "@/components/ui/Card";

interface TransparentBillSplitTableProps {
  pool: PoolDropWindow;
}

export function TransparentBillSplitTable({
  pool,
}: TransparentBillSplitTableProps) {
  const { paidStudentIdsByPool, toggleUpiPaid } = usePoolStore();
  const [copiedId, setCopiedId] = useState<string | null>(null);

  const split = computePoolBillSplit(
    pool,
    paidStudentIdsByPool[pool.id] ?? []
  );

  const handleCopyUpi = async (
    studentId: string,
    studentName: string,
    netPayableINR: number
  ) => {
    const upiString = `upi://pay?pa=campussquad@swiggy&pn=Swiggy%20CampusSquad&am=${netPayableINR}&tn=${encodeURIComponent(
      `${pool.title} - ${studentName}`
    )}`;
    try {
      await navigator.clipboard.writeText(
        `${studentName} owes ${formatINR(netPayableINR)} for ${pool.title}: ${upiString}`
      );
      setCopiedId(studentId);
      window.setTimeout(() => setCopiedId(null), 1800);
    } catch {
      // Ignore if clipboard unavailable
    }
  };

  return (
    <Card className="p-5 space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <Receipt className="h-4 w-4 text-[#FC8019]" />
          <div>
            <h2 className="font-display text-lg font-extrabold text-[#1B1E24]">
              Transparent Pro-Rata Bill Split
            </h2>
            <p className="text-xs text-[#535665]">
              Proportional GST &amp; coupon allocation + equally split gate fee
            </p>
          </div>
        </div>
        <Badge variant="savings">
          Total Payable {formatINR(split.totalPoolPayableINR)}
        </Badge>
      </div>

      <div className="overflow-x-auto">
        <table className="w-full min-w-[600px] text-left text-xs">
          <thead>
            <tr className="border-b border-[#ECE7E2] text-[11px] uppercase tracking-wider text-[#535665]">
              <th className="py-2.5 pr-3 font-bold">Student</th>
              <th className="py-2.5 px-2 font-bold text-right">Food</th>
              <th className="py-2.5 px-2 font-bold text-right">GST+Fee</th>
              <th className="py-2.5 px-2 font-bold text-right">Coupon</th>
              <th className="py-2.5 px-2 font-bold text-right">Net Share</th>
              <th className="py-2.5 px-2 font-bold text-right">Saved</th>
              <th className="py-2.5 pl-2 font-bold text-right">UPI Split</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-[#ECE7E2]">
            {split.shares
              .filter((s) => s.itemSubtotalINR > 0)
              .map((share) => (
                <tr key={share.studentId} className="hover:bg-[#FFF7F2]/60">
                  <td className="py-3 pr-3">
                    <p className="font-bold text-[#1B1E24]">
                      {share.studentName}
                    </p>
                    <p className="text-[11px] text-[#535665]">
                      {share.hostelBlock}
                      {share.roomNumber ? ` • ${share.roomNumber}` : ""}
                    </p>
                  </td>
                  <td className="py-3 px-2 text-right font-medium text-[#1B1E24]">
                    {formatINR(share.itemSubtotalINR)}
                  </td>
                  <td className="py-3 px-2 text-right text-[#535665]">
                    {formatINR(
                      share.gstShareINR +
                        share.deliveryShareINR +
                        share.platformFeeShareINR
                    )}
                  </td>
                  <td className="py-3 px-2 text-right font-semibold text-[#1BA672]">
                    -{formatINR(share.couponDiscountShareINR)}
                  </td>
                  <td className="py-3 px-2 text-right font-display text-sm font-extrabold text-[#1B1E24]">
                    {formatINR(share.netPayableINR)}
                  </td>
                  <td className="py-3 px-2 text-right font-bold text-[#1BA672]">
                    {formatINR(share.savingsVsSoloINR)} ({share.savingsPercent}%)
                  </td>
                  <td className="py-3 pl-2 text-right">
                    <div className="inline-flex items-center justify-end gap-1.5">
                      <button
                        type="button"
                        onClick={() =>
                          void toggleUpiPaid(pool.id, share.studentId)
                        }
                        className={cn(
                          "inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-[10px] font-bold cursor-pointer transition",
                          share.upiStatus === "paid"
                            ? "bg-[#E8F8F1] text-[#147A53]"
                            : "bg-amber-50 text-amber-800 border border-amber-200"
                        )}
                      >
                        {share.upiStatus === "paid" ? (
                          <CheckCircle2 className="h-3 w-3" />
                        ) : (
                          <Clock className="h-3 w-3" />
                        )}
                        {share.upiStatus === "paid" ? "Paid" : "Pending"}
                      </button>

                      <button
                        type="button"
                        onClick={() =>
                          void handleCopyUpi(
                            share.studentId,
                            share.studentName,
                            share.netPayableINR
                          )
                        }
                        title="Copy UPI split request"
                        className="inline-flex h-6 w-6 items-center justify-center rounded-lg border border-[#ECE7E2] bg-white text-[#535665] hover:border-[#FC8019] hover:text-[#FC8019] cursor-pointer"
                      >
                        {copiedId === share.studentId ? (
                          <Check className="h-3 w-3 text-[#1BA672]" />
                        ) : (
                          <Copy className="h-3 w-3" />
                        )}
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
          </tbody>
        </table>
      </div>
    </Card>
  );
}
