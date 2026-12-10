import type { Budget, PartialBudget } from "@/lib/types";
import SpotlightCard from "./SpotlightCard";

type BudgetBreakdownProps = {
    budgetData?: Budget | PartialBudget;
    totalBudget: number;
};

const CATEGORY_ICONS: Record<string, string> = {
    accommodation: "🏨",
    food: "🍜",
    transport: "🚗",
    activities: "🎯",
    miscellaneous: "📦",
};

export default function BudgetBreakdown({
    budgetData = {},
    totalBudget,
}: BudgetBreakdownProps) {
    const totalEstimated = Object.values(budgetData ?? {}).reduce(
        (total, value) => total + (Number(value) || 0),
        0
    );

    const safeTotal = totalBudget > 0 ? totalBudget : 1;
    const percentage = Math.min(
        (totalEstimated / safeTotal) * 100,
        100
    );

    return (
        <SpotlightCard className="animate-card-rise mt-6 rounded-2xl border border-white/15 bg-slate-900/75 p-6 backdrop-blur-md sm:p-8">
            <div className="flex flex-wrap items-center justify-between gap-2">
                <h3 className="text-2xl font-bold text-white">💰 Budget breakdown</h3>
                <span className="rounded-full border border-white/15 bg-slate-950/85 px-3 py-1 text-xs font-medium text-amber-300">
                    {Math.round(percentage)}% of budget allocated
                </span>
            </div>

            <div className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-5">
                {Object.entries(budgetData).map(([category, amount]) => {
                    const num = Number(amount) || 0;
                    const share =
                        totalEstimated > 0
                            ? Math.round((num / totalEstimated) * 100)
                            : 0;
                    return (
                        <div
                            key={category}
                            className="rounded-xl border border-white/10 bg-slate-950/85 p-4 transition hover:border-amber-500/40"
                        >
                            <div className="flex items-center justify-between text-xs text-slate-400">
                                <span className="capitalize">
                                    {CATEGORY_ICONS[category] ?? "💳"} {category}
                                </span>
                                <span>{share}%</span>
                            </div>

                            <p className="mt-2 text-xl font-bold text-white">
                                ₹{num.toLocaleString("en-IN")}
                            </p>
                        </div>
                    );
                })}
            </div>

            <div className="mt-5 border-t border-white/15 pt-5">
                <div className="flex items-center justify-between">
                    <span className="font-medium text-slate-300/80">
                        Your budget
                    </span>

                    <span className="font-bold text-white">
                        ₹{totalBudget.toLocaleString("en-IN")}
                    </span>
                </div>

                <div className="mt-3 h-3 overflow-hidden rounded-full bg-slate-800">
                    <div
                        className="h-full rounded-full transition-all duration-500"
                        style={{
                            width: `${percentage}%`,
                            backgroundImage:
                                "linear-gradient(90deg var(--in-oklab), #f59e0b, #fb923c)",
                        }}
                    />
                </div>

                <p className="mt-2 text-sm text-slate-400">
                    Estimated spending: ₹
                    {totalEstimated.toLocaleString("en-IN")}
                </p>
            </div>
        </SpotlightCard>
    );
}

