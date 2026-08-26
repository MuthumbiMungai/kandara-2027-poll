"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import ResultsChart from "./ResultsChart";
import { PollResults } from "@/lib/db";

interface Props {
  results: PollResults;
  activity: { bucket: string; count: number }[];
}

const POLL_SLUG = "kandara-party-preference";

export default function AdminDashboard({ results, activity }: Props) {
  const [confirmReset, setConfirmReset] = useState(false);
  const [resetting, setResetting] = useState(false);
  const [message, setMessage] = useState<string | null>(null);
  const router = useRouter();

  const handleReset = async () => {
    setResetting(true);
    try {
      const res = await fetch("/api/admin/reset", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ slug: POLL_SLUG }),
      });
      if (res.ok) {
        setMessage("Poll votes have been reset.");
        router.refresh();
      } else {
        setMessage("Failed to reset poll.");
      }
    } finally {
      setResetting(false);
      setConfirmReset(false);
    }
  };

  const handleExport = () => {
    window.location.href = `/api/admin/export?slug=${POLL_SLUG}`;
  };

  const handleLogout = async () => {
    await fetch("/api/admin/login", { method: "DELETE" });
    router.refresh();
  };

  const maxActivity = Math.max(...activity.map((a) => a.count), 1);

  return (
    <main className="min-h-screen pb-16 bg-[color:var(--kd-bg)]">
      <div className="max-w-2xl mx-auto px-5 pt-8">
        <div className="flex items-center justify-between mb-6">
          <div>
            <h1 className="font-display text-2xl font-semibold text-[color:var(--kd-black)]">
              Admin Dashboard
            </h1>
            <p className="text-sm text-neutral-500">Kandara 2027 Party Preference Poll</p>
          </div>
          <button
            onClick={handleLogout}
            className="focus-ring text-sm px-3 py-1.5 rounded-lg border border-[color:var(--kd-line)] hover:bg-neutral-50"
          >
            Log out
          </button>
        </div>

        {/* Stat cards */}
        <div className="grid grid-cols-2 gap-3 mb-6">
          <div className="bg-white rounded-xl border border-[color:var(--kd-line)] p-4">
            <p className="text-xs uppercase text-neutral-500 mb-1">Total votes</p>
            <p className="text-2xl font-semibold font-mono-tag">{results.totalVotes.toLocaleString()}</p>
          </div>
          <div className="bg-white rounded-xl border border-[color:var(--kd-line)] p-4">
            <p className="text-xs uppercase text-neutral-500 mb-1">Current winner</p>
            <p className="text-2xl font-semibold">
              {results.leading ? `${results.leading.emoji} ${results.leading.name}` : "—"}
            </p>
          </div>
        </div>

        {/* Rankings */}
        <div className="bg-white rounded-2xl border border-[color:var(--kd-line)] p-5 mb-6">
          <h2 className="text-sm font-semibold uppercase tracking-wide text-neutral-500 mb-4">
            Party Rankings
          </h2>
          <ResultsChart options={results.options} totalVotes={results.totalVotes} />
        </div>

        {/* Activity over time */}
        <div className="bg-white rounded-2xl border border-[color:var(--kd-line)] p-5 mb-6">
          <h2 className="text-sm font-semibold uppercase tracking-wide text-neutral-500 mb-4">
            Voting Activity Over Time
          </h2>
          {activity.length === 0 ? (
            <p className="text-sm text-neutral-400">No votes recorded yet.</p>
          ) : (
            <div className="flex items-end gap-1 h-32">
              {activity.map((a, i) => (
                <div
                  key={i}
                  className="flex-1 bg-[color:var(--kd-green)] rounded-t"
                  style={{ height: `${(a.count / maxActivity) * 100}%` }}
                  title={`${new Date(a.bucket).toLocaleString()}: ${a.count} votes`}
                />
              ))}
            </div>
          )}
        </div>

        {/* Actions */}
        <div className="bg-white rounded-2xl border border-[color:var(--kd-line)] p-5">
          <h2 className="text-sm font-semibold uppercase tracking-wide text-neutral-500 mb-4">
            Poll Management
          </h2>

          {message && <p className="text-sm text-[color:var(--kd-green)] mb-3">{message}</p>}

          <div className="flex flex-wrap gap-2">
            <button
              onClick={handleExport}
              className="focus-ring px-4 py-2 rounded-lg text-sm font-medium border border-[color:var(--kd-line)] hover:bg-neutral-50"
            >
              Export results to CSV
            </button>

            {!confirmReset ? (
              <button
                onClick={() => setConfirmReset(true)}
                className="focus-ring px-4 py-2 rounded-lg text-sm font-medium border border-[color:var(--kd-red)] text-[color:var(--kd-red)] hover:bg-[color:var(--kd-red)]/5"
              >
                Reset poll
              </button>
            ) : (
              <div className="flex items-center gap-2">
                <span className="text-sm text-neutral-600">Are you sure? This deletes all votes.</span>
                <button
                  onClick={handleReset}
                  disabled={resetting}
                  className="focus-ring px-3 py-1.5 rounded-lg text-sm font-medium bg-[color:var(--kd-red)] text-white disabled:opacity-50"
                >
                  {resetting ? "Resetting…" : "Confirm reset"}
                </button>
                <button
                  onClick={() => setConfirmReset(false)}
                  className="focus-ring px-3 py-1.5 rounded-lg text-sm font-medium border border-[color:var(--kd-line)]"
                >
                  Cancel
                </button>
              </div>
            )}
          </div>
        </div>
      </div>
    </main>
  );
}
