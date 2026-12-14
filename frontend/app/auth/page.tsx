"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";

import AlpineBackdrop from "../components/AlpineBackdrop";
import SpotlightCard from "../components/SpotlightCard";
import { getSupabaseClient } from "@/lib/supabase";

export default function AuthPage() {
  const router = useRouter();
  const supabase = getSupabaseClient();

  const [mode, setMode] = useState<"login" | "signup">("login");
  const [username, setUsername] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");

  useEffect(() => {
    if (!supabase) return;
    supabase.auth.getSession().then(({ data }) => {
      if (data.session) {
        router.replace("/");
      }
    });
  }, [supabase, router]);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError("");
    setMessage("");

    if (!supabase) {
      setError(
        "Supabase Auth is not configured yet. Add NEXT_PUBLIC_SUPABASE_URL and NEXT_PUBLIC_SUPABASE_ANON_KEY to frontend/.env.local."
      );
      return;
    }

    if (mode === "signup" && !username.trim()) {
      setError("Please choose a username.");
      return;
    }

    if (mode === "signup" && password !== confirmPassword) {
      setError("Passwords do not match.");
      return;
    }

    setLoading(true);
    try {
      if (mode === "login") {
        const { error: signInError } = await supabase.auth.signInWithPassword({
          email: email.trim(),
          password,
        });
        if (signInError) {
          setError(signInError.message);
          return;
        }
        router.push("/");
      } else {
        const { data, error: signUpError } = await supabase.auth.signUp({
          email: email.trim(),
          password,
          options: {
            data: {
              username: username.trim(),
              full_name: username.trim(),
              name: username.trim(),
            },
          },
        });
        if (signUpError) {
          setError(signUpError.message);
          return;
        }
        if (data.session) {
          router.push("/");
        } else {
          setMessage(
            "Account created! Check your email to confirm, then log in."
          );
          setMode("login");
          setPassword("");
          setConfirmPassword("");
        }
      }
    } finally {
      setLoading(false);
    }
  }

  return (
    <main className="relative flex min-h-screen flex-col bg-[#080d17] text-white">
      <AlpineBackdrop />

      {/* Top white navigation bar */}
      <div className="animate-drop-bar relative z-20 mx-4 mt-4 md:mx-7 md:mt-5">
        <div className="mx-auto flex h-13 max-w-7xl items-center justify-between rounded bg-white px-4 text-[#2e2e2e] shadow-xl shadow-black/20 md:px-6">
          <Link
            href="/"
            className="flex items-center gap-2.5 text-lg font-semibold tracking-tight"
          >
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
          </Link>

          <Link
            href="/"
            className="rounded-[4px] border border-slate-200 px-3.5 py-1.5 text-xs font-semibold text-[#2e2e2e] transition hover:border-[#ff8a12] hover:text-[#ff8a12]"
          >
            ← Back to Planner
          </Link>
        </div>
      </div>

      {/* Centered Auth Card */}
      <div className="relative z-10 flex flex-1 items-center justify-center px-6 py-12">
        <SpotlightCard className="animate-card-rise w-full max-w-md rounded-2xl border border-white/15 bg-slate-900/80 p-7 shadow-2xl shadow-black/50 backdrop-blur-md sm:p-8">
          <div className="text-center">
            <span className="inline-flex items-center gap-1.5 rounded-full border border-white/20 bg-white/10 px-3 py-1 text-xs font-medium text-amber-200">
              <svg
                width="12"
                height="12"
                viewBox="0 0 24 24"
                fill="#8fd61b"
                aria-hidden="true"
              >
                <path d="M12 2L14.4 9.6L22 12L14.4 14.4L12 22L9.6 14.4L2 12L9.6 9.6L12 2Z" />
              </svg>
              Save &amp; manage your private trips
            </span>

            <h1 className="mt-4 text-3xl font-bold tracking-tight text-white">
              {mode === "login" ? "Welcome back" : "Create your account"}
            </h1>
            <p className="mt-1.5 text-sm text-slate-300/75">
              {mode === "login"
                ? "Log in to view and manage your saved itineraries."
                : "Sign up to save AI-generated trips across devices."}
            </p>
          </div>

          {/* Mode Tabs */}
          <div className="mt-6 grid grid-cols-2 rounded-xl border border-white/10 bg-slate-950/80 p-1">
            <button
              type="button"
              onClick={() => {
                setMode("login");
                setError("");
                setMessage("");
              }}
              className={`rounded-lg py-2 text-sm font-semibold transition ${
                mode === "login"
                  ? "bg-[#ff8a12] text-white shadow-md shadow-[#ff8a12]/25"
                  : "text-slate-400 hover:text-white"
              }`}
            >
              Log in
            </button>
            <button
              type="button"
              onClick={() => {
                setMode("signup");
                setError("");
                setMessage("");
              }}
              className={`rounded-lg py-2 text-sm font-semibold transition ${
                mode === "signup"
                  ? "bg-[#ff8a12] text-white shadow-md shadow-[#ff8a12]/25"
                  : "text-slate-400 hover:text-white"
              }`}
            >
              Sign up
            </button>
          </div>

          <form onSubmit={handleSubmit} className="mt-6 space-y-4">
            {mode === "signup" && (
              <div>
                <label
                  htmlFor="auth-username"
                  className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-slate-300"
                >
                  Username
                </label>
                <input
                  id="auth-username"
                  type="text"
                  required
                  minLength={2}
                  maxLength={32}
                  autoComplete="username"
                  value={username}
                  onChange={(e) => setUsername(e.target.value)}
                  placeholder="Choose a username"
                  className="w-full rounded-xl border border-white/15 bg-slate-950/85 px-4 py-3 text-sm text-white placeholder:text-slate-500 outline-none transition focus:border-[#ff8a12] focus:ring-2 focus:ring-[#ff8a12]/20"
                />
              </div>
            )}

            <div>
              <label
                htmlFor="auth-email"
                className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-slate-300"
              >
                Email
              </label>
              <input
                id="auth-email"
                type="email"
                required
                autoComplete="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="you@example.com"
                className="w-full rounded-xl border border-white/15 bg-slate-950/85 px-4 py-3 text-sm text-white placeholder:text-slate-500 outline-none transition focus:border-[#ff8a12] focus:ring-2 focus:ring-[#ff8a12]/20"
              />
            </div>

            <div>
              <label
                htmlFor="auth-password"
                className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-slate-300"
              >
                Password
              </label>
              <div className="relative">
                <input
                  id="auth-password"
                  type={showPassword ? "text" : "password"}
                  required
                  minLength={mode === "signup" ? 12 : 1}
                  autoComplete={
                    mode === "login" ? "current-password" : "new-password"
                  }
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder={mode === "signup" ? "Min 12 characters" : "Password"}
                  className="w-full rounded-xl border border-white/15 bg-slate-950/85 px-4 py-3 pr-16 text-sm text-white placeholder:text-slate-500 outline-none transition focus:border-[#ff8a12] focus:ring-2 focus:ring-[#ff8a12]/20"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword((prev) => !prev)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-xs font-medium text-slate-400 hover:text-white"
                >
                  {showPassword ? "Hide" : "Show"}
                </button>
              </div>
            </div>

            {mode === "signup" && (
              <div>
                <label
                  htmlFor="auth-confirm-password"
                  className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-slate-300"
                >
                  Confirm password
                </label>
                <input
                  id="auth-confirm-password"
                  type={showPassword ? "text" : "password"}
                  required
                  minLength={mode === "signup" ? 12 : 1}
                  autoComplete="new-password"
                  value={confirmPassword}
                  onChange={(e) => setConfirmPassword(e.target.value)}
                  placeholder="Re-enter password"
                  className="w-full rounded-xl border border-white/15 bg-slate-950/85 px-4 py-3 text-sm text-white placeholder:text-slate-500 outline-none transition focus:border-[#ff8a12] focus:ring-2 focus:ring-[#ff8a12]/20"
                />
              </div>
            )}

            {error && (
              <div className="rounded-xl border border-red-500/40 bg-red-950/50 px-3.5 py-2.5 text-xs text-red-300">
                {error}
              </div>
            )}

            {message && (
              <div className="rounded-xl border border-emerald-500/40 bg-emerald-950/50 px-3.5 py-2.5 text-xs text-emerald-300">
                {message}
              </div>
            )}

            <button
              type="submit"
              disabled={loading}
              className="w-full rounded-xl bg-gradient-to-r from-[#ff8a12] to-[#ff6b00] px-5 py-3.5 text-sm font-bold text-white shadow-lg shadow-[#ff8a12]/25 transition hover:brightness-110 disabled:cursor-not-allowed disabled:opacity-50"
            >
              {loading
                ? "Please wait..."
                : mode === "login"
                  ? "Log in to Trail Craft AI"
                  : "Create account"}
            </button>
          </form>

          <div className="mt-6 border-t border-white/10 pt-4 text-center">
            <Link
              href="/"
              className="text-xs font-medium text-slate-400 transition hover:text-[#ff8a12]"
            >
              Continue as guest without saving →
            </Link>
          </div>
        </SpotlightCard>
      </div>
    </main>
  );
}
