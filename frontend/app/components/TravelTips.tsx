import SpotlightCard from "./SpotlightCard";

type TravelTipsProps = {
    tips?: string[];
};

export default function TravelTips({
    tips = [],
}: TravelTipsProps) {
    if (!tips || tips.length === 0) {
        return null;
    }

    return (
        <SpotlightCard className="animate-card-rise mt-6 rounded-2xl border border-white/15 bg-slate-900/75 p-6 backdrop-blur-md sm:p-8">
            <h3 className="text-2xl font-bold text-white">
                💡 Travel tips
            </h3>

            <ul className="mt-5 grid gap-3 sm:grid-cols-2">
                {tips.map((tip, index) => (
                    <li
                        key={index}
                        className="flex gap-3 rounded-xl border border-white/10 bg-slate-950/80 p-4 text-sm leading-6 text-slate-200"
                    >
                        <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-amber-500/15 text-xs font-bold text-amber-300">
                            {index + 1}
                        </span>
                        <span>{tip}</span>
                    </li>
                ))}
            </ul>
        </SpotlightCard>
    );
}

