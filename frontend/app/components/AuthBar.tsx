"use client";

import { useState } from "react";

type AuthBarProps = {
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

export default function AuthBar({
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
}: AuthBarProps) {
  const [open, setOpen] = useState(false);
  const [mode, setMode] = useState<"signin" | "signup">("signin");
  const [chosenUsername, setChosenUsername] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [copiedUid, setCopiedUid] = useState(false);

  if (!authEnabled) {
    return null;
  }

  async function handleCopyUid() {
    if (!userId) return;
    try {
      await navigator.clipboard.writeText(userId);
      setCopiedUid(true);
      setTimeout(() => setCopiedUid(false), 1800);
    } catch {
      // Clipboard may be unavailable
    }
  }

  if (userEmail) {
    return (
      <div className="mt-6 flex flex-wrap items-center justify-center gap-2.5 text-sm">
        <span className="rounded-full border border-amber-500/30 bg-amber-500/10 px-3 py-1 text-amber-200">
          Signed in as{" "}
          <strong className="text-amber-300">
            {username ? `@${username}` : userEmail}
          </strong>
        </span>
        {userId && (
          <button
            type="button"
            onClick={handleCopyUid}
            title={`Full Supabase UID: ${userId}`}
            className="rounded-full border border-white/15 bg-slate-900/80 px-3 py-1 font-mono text-xs text-slate-300 transition hover:border-[#ff8a12]/60 hover:text-white"
          >
            {copiedUid ? "✓ UID Copied" : `UID: ${userId.slice(0, 8)}…`}
          </button>
        )}
        <button
          type="button"
          onClick={onSignOut}
          disabled={authLoading}
          className="rounded-lg border border-white/15 bg-slate-900/80 px-3 py-1 text-xs font-semibold text-amber-200/80 transition hover:border-amber-500/50 hover:text-white disabled:opacity-50"
        >
          Sign out
        </button>
      </div>
    );
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!email.trim() || !password) return;
    if (mode === "signin") {
      await onSignIn(email.trim(), password);
    } else {
      await onSignUp(email.trim(), password, chosenUsername.trim());
    }
  }

  return (
    <div className="mt-6 flex flex-col items-center">
      <div className="flex items-center gap-3 text-xs text-slate-300/80">
        <span>Guests can generate trips anytime.</span>
        <button
          type="button"
          onClick={() => setOpen((prev) => !prev)}
          className="rounded-lg border border-amber-500/40 bg-amber-500/10 px-3 py-1.5 font-semibold text-amber-300 transition hover:bg-amber-500/20"
        >
          {open ? "Close" : "Sign in to save trips"}
        </button>
      </div>

      {open && (
        <form
          onSubmit={handleSubmit}
          className="mt-4 w-full max-w-md space-y-3 rounded-xl border border-white/15 bg-slate-900/90 p-4 text-left"
        >
          <div className="flex items-center justify-between">
            <p className="text-sm font-semibold text-slate-100">
              {mode === "signin" ? "Sign in" : "Create account"}
            </p>
            <button
              type="button"
              onClick={() =>
                setMode((prev) => (prev === "signin" ? "signup" : "signin"))
              }
              className="text-xs text-amber-400 hover:underline"
            >
              {mode === "signin"
                ? "Need an account? Sign up"
                : "Already have an account? Sign in"}
            </button>
          </div>

          {mode === "signup" && (
            <input
              type="text"
              required
              minLength={2}
              maxLength={32}
              value={chosenUsername}
              onChange={(e) => setChosenUsername(e.target.value)}
              placeholder="Choose a username"
              className="w-full rounded-lg border border-white/15 bg-slate-950/85 px-3 py-2 text-sm text-white placeholder:text-slate-500 outline-none focus:border-amber-500"
            />
          )}

          <input
            type="email"
            required
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="Email address"
            className="w-full rounded-lg border border-white/15 bg-slate-950/85 px-3 py-2 text-sm text-white placeholder:text-slate-500 outline-none focus:border-amber-500"
          />

          <input
            type="password"
            required
            minLength={mode === "signup" ? 12 : 1}
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            placeholder={mode === "signup" ? "Password (min 12 characters)" : "Password"}
            className="w-full rounded-lg border border-white/15 bg-slate-950/85 px-3 py-2 text-sm text-white placeholder:text-slate-500 outline-none focus:border-amber-500"
          />

          {authError && (
            <p className="text-xs text-red-400">{authError}</p>
          )}
          {authMessage && (
            <p className="text-xs text-emerald-400">{authMessage}</p>
          )}

          <button
            type="submit"
            disabled={authLoading}
            className="w-full rounded-lg bg-amber-600 px-4 py-2 text-sm font-semibold text-white transition hover:bg-amber-500 disabled:opacity-50"
          >
            {authLoading
              ? "Please wait..."
              : mode === "signin"
                ? "Sign in"
                : "Sign up"}
          </button>
        </form>
      )}
    </div>
  );
}

