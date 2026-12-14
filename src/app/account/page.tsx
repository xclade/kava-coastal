"use client";

import React, { useState } from "react";
import Link from "next/link";
import { LogOut, User } from "lucide-react";
import { useStore } from "@/context/store-context";
import { cn } from "@/lib/utils";

export default function AccountPage() {
  const { mode, customer, login, register, logout } = useStore();
  const [tab, setTab] = useState<"login" | "register">("login");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [firstName, setFirstName] = useState("");
  const [lastName, setLastName] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setBusy(true);
    try {
      const res =
        tab === "login"
          ? await login(email, password)
          : await register({
              email,
              password,
              first_name: firstName,
              last_name: lastName,
            });
      if (!res.ok) setError(res.error || "Authentication failed");
    } finally {
      setBusy(false);
    }
  };

  if (customer) {
    return (
      <div className="container-store py-14 pb-20">
        <div className="mx-auto max-w-xl rounded-3xl border border-hairline bg-surface p-8 sm:p-10">
          <div className="flex items-center justify-between gap-4">
            <div className="flex items-center gap-3.5">
              <div className="flex h-12 w-12 items-center justify-center rounded-full bg-pine text-sand-gold">
                <User className="h-5 w-5" />
              </div>
              <div>
                <p className="text-xs font-bold tracking-[0.12em] text-pine uppercase">
                  {mode === "live" ? "XCLADE ACCOUNT" : "DEMO SESSION"}
                </p>
                <h1 className="font-display text-2xl font-bold text-ink">
                  {[customer.first_name, customer.last_name]
                    .filter(Boolean)
                    .join(" ") || customer.email}
                </h1>
              </div>
            </div>
            <button
              type="button"
              onClick={logout}
              className="inline-flex items-center gap-1.5 rounded-full border border-hairline bg-white px-4 py-2 text-xs font-semibold text-ink hover:border-ink"
            >
              <LogOut className="h-3.5 w-3.5" />
              <span>Sign Out</span>
            </button>
          </div>

          <p className="mt-5 text-sm text-ink-secondary">
            Signed in as <strong className="text-ink">{customer.email}</strong>.
          </p>

          <div className="mt-7 flex flex-wrap gap-3">
            <Link
              href="/collections/all"
              className="rounded-full bg-ink px-6 py-2.5 text-sm font-semibold text-white hover:bg-pine"
            >
              Continue Shopping
            </Link>
            <Link
              href="/wishlist"
              className="rounded-full border border-hairline bg-white px-6 py-2.5 text-sm font-semibold text-ink hover:border-ink"
            >
              View Saved Items
            </Link>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="container-store py-14 pb-20">
      <div className="mx-auto max-w-md rounded-3xl border border-hairline bg-white p-7 shadow-xs sm:p-9">
        <p className="text-[11px] font-bold tracking-[0.14em] text-pine uppercase">
          {mode === "live" ? "XCLADE CUSTOMER AUTH" : "CUSTOMER ACCOUNT (DEMO)"}
        </p>
        <h1 className="mt-1.5 font-display text-3xl font-bold text-ink">
          {tab === "login" ? "Sign In" : "Create Account"}
        </h1>

        <div className="mt-5 grid grid-cols-2 rounded-full bg-surface p-1">
          <button
            type="button"
            onClick={() => {
              setTab("login");
              setError(null);
            }}
            className={cn(
              "rounded-full py-2 text-xs font-semibold transition-colors",
              tab === "login" ? "bg-white text-ink shadow-xs" : "text-ink-muted"
            )}
          >
            Sign In
          </button>
          <button
            type="button"
            onClick={() => {
              setTab("register");
              setError(null);
            }}
            className={cn(
              "rounded-full py-2 text-xs font-semibold transition-colors",
              tab === "register"
                ? "bg-white text-ink shadow-xs"
                : "text-ink-muted"
            )}
          >
            Register
          </button>
        </div>

        <form onSubmit={(e) => void handleSubmit(e)} className="mt-6 space-y-4">
          {tab === "register" ? (
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-semibold text-ink-secondary">
                  First name
                </label>
                <input
                  type="text"
                  required
                  value={firstName}
                  onChange={(e) => setFirstName(e.target.value)}
                  className="mt-1.5 h-11 w-full rounded-xl border border-hairline px-3.5 text-sm outline-none focus:border-pine"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-ink-secondary">
                  Last name
                </label>
                <input
                  type="text"
                  required
                  value={lastName}
                  onChange={(e) => setLastName(e.target.value)}
                  className="mt-1.5 h-11 w-full rounded-xl border border-hairline px-3.5 text-sm outline-none focus:border-pine"
                />
              </div>
            </div>
          ) : null}

          <div>
            <label className="block text-xs font-semibold text-ink-secondary">
              Email address
            </label>
            <input
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="you@domain.com"
              className="mt-1.5 h-11 w-full rounded-xl border border-hairline px-3.5 text-sm outline-none focus:border-pine"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-ink-secondary">
              Password
            </label>
            <input
              type="password"
              required
              minLength={6}
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="••••••••"
              className="mt-1.5 h-11 w-full rounded-xl border border-hairline px-3.5 text-sm outline-none focus:border-pine"
            />
          </div>

          {error ? (
            <p className="text-xs font-medium text-sale">{error}</p>
          ) : null}

          <button
            type="submit"
            disabled={busy}
            className="h-12 w-full rounded-full bg-ink text-sm font-semibold text-white transition-colors hover:bg-pine disabled:opacity-50"
          >
            {busy
              ? "Please wait..."
              : tab === "login"
                ? "Sign In"
                : "Create Account"}
          </button>
        </form>
      </div>
    </div>
  );
}
