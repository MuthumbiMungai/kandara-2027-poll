"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";

export default function AdminLogin() {
  const [password, setPassword] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const router = useRouter();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError(null);
    try {
      const res = await fetch("/api/admin/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ password }),
      });
      if (!res.ok) {
        const data = await res.json();
        setError(data.error || "Login failed.");
        return;
      }
      router.refresh();
    } catch {
      setError("Network error. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <main className="min-h-screen flex items-center justify-center px-5 bg-[color:var(--kd-bg)]">
      <form
        onSubmit={handleSubmit}
        className="w-full max-w-sm bg-white rounded-2xl border border-[color:var(--kd-line)] p-6 shadow-sm"
      >
        <h1 className="font-display text-xl font-semibold text-[color:var(--kd-black)] mb-1">
          Admin Access
        </h1>
        <p className="text-sm text-neutral-500 mb-5">Kandara 2027 Poll Dashboard</p>

        <label className="block text-xs font-medium uppercase tracking-wide text-neutral-500 mb-1.5">
          Password
        </label>
        <input
          type="password"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          className="focus-ring w-full px-3.5 py-2.5 rounded-lg border border-[color:var(--kd-line)] mb-3"
          autoFocus
          required
        />

        {error && <p className="text-sm text-[color:var(--kd-red)] mb-3">{error}</p>}

        <button
          type="submit"
          disabled={loading}
          className="focus-ring w-full py-2.5 rounded-lg font-semibold text-white bg-[color:var(--kd-black)] disabled:opacity-50 hover:opacity-90 transition"
        >
          {loading ? "Checking…" : "Log in"}
        </button>
      </form>
    </main>
  );
}
