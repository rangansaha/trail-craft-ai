import type { Activity, DayPlan, PartialActivity, PartialDayPlan } from "@/lib/types";
import SpotlightCard from "./SpotlightCard";

type ItineraryProps = {
    days?: (DayPlan | PartialDayPlan)[];
};

type ActivityCardProps = {
    activity?: Activity | PartialActivity;
    label: string;
    icon: string;
};

function ActivityCard({
    activity,
    label,
    icon,
}: ActivityCardProps) {
    const place = activity?.place || "Planning place...";
    const description = activity?.activity || "Drafting activity...";

    return (
        <div className="flex flex-col justify-between rounded-xl border border-white/10 bg-slate-950/75 p-5 transition hover:border-amber-500/40">
            <div>
                <p className="mb-3 inline-flex items-center gap-1.5 rounded-full bg-amber-500/10 px-2.5 py-1 text-xs font-semibold tracking-wider text-amber-300">
                    <span>{icon}</span>
                    <span>{label}</span>
                </p>

                <h5 className="text-lg font-bold text-white">
                    📍 {place}
                </h5>

                <p className="mt-2 text-sm leading-6 text-slate-300">
                    {description}
                </p>
            </div>

            {activity?.place && (
                <a
                    href={`https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(
                        activity.place
                    )}`}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="mt-4 inline-flex w-fit items-center gap-1.5 rounded-lg border border-white/15 bg-slate-900/80 px-3.5 py-2 text-xs font-semibold text-amber-300 transition hover:border-amber-500/60 hover:bg-amber-500/15"
                >
                    🗺️ View on Map ↗
                </a>
            )}
        </div>
    );
}

export default function Itinerary({
    days,
}: ItineraryProps) {
    return (
        <section className="mt-8">
            <div className="mb-6 flex items-center justify-between">
                <h3 className="text-3xl font-bold text-white">
                    🗓️ Your itinerary
                </h3>
                <span className="text-xs font-medium uppercase tracking-widest text-amber-300/60">
                    {(days || []).length} {(days || []).length === 1 ? "Day" : "Days"}
                </span>
            </div>

            <div className="space-y-6">
                {(days || []).map((day, idx) => (
                    <SpotlightCard
                        key={day.day || idx + 1}
                        className="animate-card-rise overflow-hidden rounded-2xl border border-white/15 bg-slate-900/75 backdrop-blur-md"
                    >
                        {/* Day Header */}
                        <div className="flex items-center gap-3 border-b border-white/15 bg-slate-950/85 px-6 py-5">
                            <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-amber-500/15 text-sm font-bold text-amber-300">
                                {String(day.day || idx + 1).padStart(2, "0")}
                            </span>
                            <h4 className="text-xl font-bold text-white">
                                Day {day.day || idx + 1}
                            </h4>
                        </div>

                        {/* Activities */}
                        <div className="grid gap-5 p-6 md:grid-cols-3">
                            <ActivityCard
                                activity={day.morning}
                                label="MORNING"
                                icon="🌅"
                            />

                            <ActivityCard
                                activity={day.afternoon}
                                label="AFTERNOON"
                                icon="☀️"
                            />

                            <ActivityCard
                                activity={day.evening}
                                label="EVENING"
                                icon="🌆"
                            />
                        </div>
                    </SpotlightCard>
                ))}
            </div>
        </section>
    );
}

