"use client";

import { useState } from "react";

import type { PartialTripPlan, TripPlan } from "@/lib/types";
import SpotlightCard from "./SpotlightCard";

type TripSummaryProps = {
    destination: string;
    summary?: string;
    totalBudget: number;
    plan?: TripPlan | PartialTripPlan | null;
};

export default function TripSummary({
    destination,
    summary,
    totalBudget,
    plan,
}: TripSummaryProps) {
    const [copied, setCopied] = useState(false);

    async function handleCopy() {
        if (!plan) return;
        const lines: string[] = [
            `✈️ ${destination} — AI Travel Plan`,
            `✈️ ${destination} — Trail Craft AI`,
            `Estimated Total: ₹${totalBudget.toLocaleString("en-IN")}`,
            "",
            plan.summary || "",
            "",
        ];
        for (const day of plan.days ?? []) {
            lines.push(`Day ${day.day ?? ""}:`);
            if (day.morning?.place) {
                lines.push(`  🌅 Morning: ${day.morning.place} — ${day.morning.activity ?? ""}`);
            }
            if (day.afternoon?.place) {
                lines.push(`  ☀️ Afternoon: ${day.afternoon.place} — ${day.afternoon.activity ?? ""}`);
            }
            if (day.evening?.place) {
                lines.push(`  🌆 Evening: ${day.evening.place} — ${day.evening.activity ?? ""}`);
            }
            lines.push("");
        }
        if (plan.tips?.length) {
            lines.push("💡 Travel Tips:");
            for (const tip of plan.tips) {
                lines.push(`  • ${tip}`);
            }
        }
        try {
            await navigator.clipboard.writeText(lines.join("\n"));
            setCopied(true);
            setTimeout(() => setCopied(false), 2000);
        } catch {
            // Clipboard may be unavailable in restricted contexts
        }
    }

    return (
        <SpotlightCard className="animate-card-rise rounded-2xl border border-amber-500/25 bg-slate-900/80 p-6 shadow-2xl shadow-black/30 backdrop-blur-md sm:p-8">
            <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-start">
                <div>
                    <span className="inline-flex items-center gap-1.5 rounded-full border border-amber-500/30 bg-amber-500/10 px-3 py-1 text-xs font-semibold uppercase tracking-wider text-amber-300">
                        🎫 Boarding Pass · AI Itinerary
                    </span>

                    <h2 className="mt-3 text-3xl font-bold tracking-tight text-white sm:text-4xl">
                        {destination}
                    </h2>
                </div>

                <div className="flex flex-wrap items-center gap-3">
                    <div className="rounded-xl border border-emerald-500/25 bg-slate-950/85 px-5 py-3">
                        <p className="text-xs text-slate-400">
                            Estimated total
                        </p>

                        <p className="text-2xl font-bold text-emerald-400">
                            ₹{totalBudget.toLocaleString("en-IN")}
                        </p>
                    </div>

                    {plan && (
                        <button
                            type="button"
                            onClick={handleCopy}
                            className="rounded-xl border border-amber-500/40 bg-amber-500/10 px-4 py-3 text-xs font-semibold text-amber-200 transition hover:bg-amber-500/20"
                        >
                            {copied ? "✓ Copied!" : "📋 Copy Plan"}
                        </button>
                    )}
                </div>
            </div>

            <p className="mt-5 leading-7 text-slate-200">
                {summary || "Generating your trip summary..."}
            </p>
        </SpotlightCard>
    );
}

