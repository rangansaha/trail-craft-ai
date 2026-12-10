"use client";

import Link from "next/link";
import AuthBar from "./AuthBar";

type QuickPreset = {
  label: string;
  country: string;
  destination: string;
};

const QUICK_PRESETS: QuickPreset[] = [
  { label: "Goa · India", country: "India", destination: "Goa" },
  { label: "Tokyo & Kyoto · Japan", country: "Japan", destination: "Tokyo, Kyoto" },
  { label: "Paris · France", country: "France", destination: "Paris" },
  { label: "Bali · Indonesia", country: "Indonesia", destination: "Bali (Ubud & Seminyak)" },
  { label: "Swiss Alps · Switzerland", country: "Switzerland", destination: "Interlaken, Zermatt" },
];

type TravelHeroProps = {
  onSelectPreset: (country: string, destination: string) => void;
  authEnabled: boolean;
  userId: string | null;
  username: string | null;
  userEmail: string | null;
  authLoading: boolean;
  authError: string;
  authMessage: string;
  onSignIn: (email: string, password: string) => Promise<void>;
  onSignUp: (email: string, password: string, username?: string) => Promise<void>;
  onSignOut: () => Promise<void>;
};

export default function TravelHero({
  onSelectPreset,
  authEnabled,
  userId,
  username,
  userEmail,
  authLoading,
  authError,
  authMessage,
  onSignIn,
  onSignUp,
  onSignOut,
}: TravelHeroProps) {
  function scrollToPlanner() {
    document
      .getElementById("trip-planner-form")
      ?.scrollIntoView({ behavior: "smooth" });
  }

  return (
    <header className="relative z-10 border-b border-white/15">

      {/* Crisp white top bar (RidgeAI style) */}
      <div className="animate-drop-bar relative z-20 mx-4 mt-4 md:mx-7 md:mt-5">
        <div className="mx-auto flex h-13 max-w-7xl items-center justify-between rounded bg-white px-4 text-[#2e2e2e] shadow-xl shadow-black/20 md:px-6">
          <div className="flex items-center gap-2.5 text-lg font-semibold tracking-tight">
            <svg
              className="h-5 w-5 shrink-0"
              viewBox="0 0 24 24"
              fill="none"
              aria-hidden="true"
            >
              <path d="M12 2L20.66 7V17L12 22L3.34 17V7L12 2Z" fill="#ff8a12" />
              <path d="M7.5 15.5L12 8.5L16.5 15.5H7.5Z" fill="#ffffff" />
            </svg>
            <span>
              Trail Craft <span className="text-[#ff8a12]">AI</span>
            </span>
          </div>

          <nav className="hidden items-center gap-7 text-sm font-medium md:flex">
            <a
              href="#trip-planner-form"
              className="transition hover:text-[#ff8a12]"
            >
              Planner
            </a>
            <a
              href="#quick-presets"
              className="transition hover:text-[#ff8a12]"
            >
              Destinations
            </a>
            {userEmail && (
              <a
                href="#saved-trips"
                className="transition hover:text-[#ff8a12]"
              >
                Saved Trips
              </a>
            )}
          </nav>

          <div className="flex items-center gap-2.5">
            {userEmail ? (
              <button
                type="button"
                onClick={onSignOut}
                className="rounded-[4px] border border-slate-200 px-3 py-1.5 text-xs font-semibold text-[#2e2e2e] transition hover:border-[#ff8a12] hover:text-[#ff8a12]"
              >
                Sign out
              </button>
            ) : (
              <Link
                href="/auth"
                className="rounded-[4px] border border-slate-200 px-3 py-1.5 text-xs font-semibold text-[#2e2e2e] transition hover:border-[#ff8a12] hover:text-[#ff8a12]"
              >
                Log in
              </Link>
            )}

            <button
              type="button"
              onClick={scrollToPlanner}
              className="rounded-[4px] bg-[#ff8a12] px-4 py-1.5 text-xs font-semibold text-white shadow-[0_6px_18px_rgba(255,138,18,0.45)] transition hover:-translate-y-0.5 hover:brightness-105"
            >
              Start Planning
            </button>
          </div>
        </div>
      </div>

      {/* Centre hero copy */}
      <div className="relative z-10 mx-auto max-w-5xl px-6 pb-20 pt-14 text-center md:pb-24 md:pt-16">
        <div className="mx-auto mb-5 inline-flex items-center gap-2 rounded-full border border-white/30 bg-white/15 px-4 py-1.5 text-xs font-medium text-white backdrop-blur-md">
          <svg
            width="13"
            height="13"
            viewBox="0 0 24 24"
            fill="#8fd61b"
            aria-hidden="true"
          >
            <path d="M12 2L14.4 9.6L22 12L14.4 14.4L12 22L9.6 14.4L2 12L9.6 9.6L12 2Z" />
          </svg>
          <span>Now with multi-region AI itineraries</span>
        </div>

        <h1 className="mx-auto max-w-3xl text-4xl font-normal leading-[1.05] tracking-[-0.03em] text-white drop-shadow-md sm:text-6xl">
          Plan Real Trips
          <br />
          from a Plain Idea.
        </h1>

        <p className="mx-auto mt-5 max-w-xl text-sm leading-relaxed text-white/90 sm:text-base">
          Turn one destination and budget into a day-by-day itinerary with live
          weather and cost estimates. Describe what you love and Trail Craft AI builds
          your trip.
        </p>

        {/* Quick-start destination presets */}
        <div
          id="quick-presets"
          className="mt-7 flex flex-wrap items-center justify-center gap-2"
        >
          {QUICK_PRESETS.map((preset) => (
            <button
              key={preset.label}
              type="button"
              onClick={() => {
                onSelectPreset(preset.country, preset.destination);
                scrollToPlanner();
              }}
              className="rounded-full border border-white/25 bg-slate-950/45 px-3.5 py-1.5 text-xs font-medium text-white/90 backdrop-blur-md transition hover:-translate-y-0.5 hover:border-[#ff8a12] hover:bg-[#ff8a12]/20"
            >
              ✈️ {preset.label}
            </button>
          ))}
        </div>

        {/* Lime sparkle perks */}
        <div className="mt-6 flex flex-wrap items-center justify-center gap-x-6 gap-y-2 text-xs font-medium text-white/90">
          {["No credit card required", "Live 7-day weather", "Instant day-by-day plan"].map(
            (perk) => (
              <span key={perk} className="inline-flex items-center gap-1.5">
                <svg
                  width="12"
                  height="12"
                  viewBox="0 0 24 24"
                  fill="#8fd61b"
                  aria-hidden="true"
                >
                  <path d="M12 2L14.4 9.6L22 12L14.4 14.4L12 22L9.6 14.4L2 12L9.6 9.6L12 2Z" />
                </svg>
                {perk}
              </span>
            )
          )}
        </div>

        <AuthBar
          authEnabled={authEnabled}
          userId={userId}
          username={username}
          userEmail={userEmail}
          authLoading={authLoading}
          authError={authError}
          authMessage={authMessage}
          onSignIn={onSignIn}
          onSignUp={onSignUp}
          onSignOut={onSignOut}
        />
      </div>
    </header>
  );
}
