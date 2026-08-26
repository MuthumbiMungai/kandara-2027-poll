"use client";

import { useEffect, useState, useCallback } from "react";
import ResultsChart from "./ResultsChart";
import ShareButtons from "./ShareButtons";
import { PollResults } from "@/lib/db";

interface Props {
  slug: string;
  question: string;
  disclaimer: string;
}

const STORAGE_KEY_PREFIX = "kandara2027_voted_";

export default function PollCard({ slug, question, disclaimer }: Props) {
  const [results, setResults] = useState<PollResults | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [selected, setSelected] = useState<number | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [hasVoted, setHasVoted] = useState(false);

  const storageKey = STORAGE_KEY_PREFIX + slug;

  const fetchResults = useCallback(async () => {
    try {
      const res = await fetch(`/api/results?slug=${encodeURIComponent(slug)}`, { cache: "no-store" });
      if (!res.ok) throw new Error("Failed to load results.");
      const data = await res.json();
      setResults(data);
      setError(null);
    } catch (e) {
      setError("Couldn't load poll results. Please refresh.");
    } finally {
      setLoading(false);
    }
  }, [slug]);

  useEffect(() => {
    fetchResults();
    if (typeof window !== "undefined" && localStorage.getItem(storageKey)) {
      setHasVoted(true);
    }
  }, [fetchResults, storageKey]);

  const handleVote = async () => {
    if (selected === null || submitting) return;
    setSubmitting(true);
    setError(null);
    try {
      const res = await fetch("/api/vote", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ slug, optionId: selected }),
      });
      const data = await res.json();

      if (!res.ok) {
        if (data.alreadyVoted) {
          localStorage.setItem(storageKey, "1");
          setHasVoted(true);
        } else {
          setError(data.error || "Something went wrong.");
        }
        return;
      }

      localStorage.setItem(storageKey, "1");
      setHasVoted(true);
      await fetchResults();
    } catch (e) {
      setError("Network error. Please check your connection and try again.");
    } finally {
      setSubmitting(false);
    }
  };

  if (loading) {
    return (
      <div className="max-w-md mx-auto px-5">
        <div className="bg-[color:var(--kd-card)] rounded-2xl border border-[color:var(--kd-line)] p-6 animate-pulse space-y-3">
          <div className="h-4 bg-neutral-200 rounded w-3/4" />
          <div className="h-4 bg-neutral-200 rounded w-full" />
          <div className="h-4 bg-neutral-200 rounded w-5/6" />
        </div>
      </div>
    );
  }

  if (!results) {
    return (
      <div className="max-w-md mx-auto px-5 text-center text-neutral-600">
        <p>{error || "This poll isn't available right now."}</p>
      </div>
    );
  }

  const shareUrl = typeof window !== "undefined" ? window.location.href : "";

  return (
    <div className="max-w-md mx-auto px-5 pb-16">
      <div className="bg-[color:var(--kd-card)] rounded-2xl border border-[color:var(--kd-line)] shadow-sm p-6">
        <h2 className="font-display text-xl font-semibold leading-snug text-[color:var(--kd-black)]">
          {question}
        </h2>

        {!results.poll.active && (
          <p className="mt-3 text-xs font-mono-tag uppercase text-[color:var(--kd-red)]">
            This poll is currently closed.
          </p>
        )}

        {!hasVoted && results.poll.active ? (
          <>
            <div className="mt-5 space-y-2" role="radiogroup" aria-label="Party options">
              {results.options.map((opt) => (
                <button
                  key={opt.id}
                  role="radio"
                  aria-checked={selected === opt.id}
                  onClick={() => setSelected(opt.id)}
                  className={`option-card focus-ring w-full flex items-center gap-3 text-left px-4 py-3 rounded-xl border-2 ${
                    selected === opt.id
                      ? "border-[color:var(--kd-green)] bg-[color:var(--kd-green)]/5"
                      : "border-[color:var(--kd-line)] bg-white hover:border-neutral-300"
                  }`}
                >
                  <span className="text-lg">{opt.emoji}</span>
                  <span className="font-medium text-sm text-[color:var(--kd-ink)]">{opt.name}</span>
                  {selected === opt.id && (
                    <span className="ml-auto text-[color:var(--kd-green)] text-sm">✓</span>
                  )}
                </button>
              ))}
            </div>

            {error && <p className="mt-3 text-sm text-[color:var(--kd-red)]">{error}</p>}

            <button
              onClick={handleVote}
              disabled={selected === null || submitting}
              className="focus-ring mt-5 w-full py-3.5 rounded-xl font-semibold text-white bg-[color:var(--kd-black)] disabled:opacity-30 disabled:cursor-not-allowed hover:opacity-90 transition"
            >
              {submitting ? "Recording your vote…" : "CAST MY VOTE"}
            </button>

            <p className="mt-4 text-[11px] text-center text-neutral-500 leading-relaxed">
              We do not require your name, phone number or email address to participate.
            </p>
          </>
        ) : (
          <>
            <div className="mt-4 mb-5 px-4 py-3 rounded-xl bg-[color:var(--kd-green)]/8 border border-[color:var(--kd-green)]/20">
              <p className="text-sm font-medium text-[color:var(--kd-green)]">
                Thank you for participating. Your vote has been recorded.
              </p>
            </div>

            <h3 className="text-sm font-semibold uppercase tracking-wide text-neutral-500 mb-3">
              Current Poll Results
            </h3>
            <ResultsChart options={results.options} totalVotes={results.totalVotes} />

            <div className="mt-5 pt-4 border-t border-[color:var(--kd-line)] text-sm text-neutral-600 space-y-1">
              <p className="font-mono-tag">
                <strong className="text-[color:var(--kd-ink)]">{results.totalVotes.toLocaleString()}</strong> people have voted
              </p>
              {results.leading && results.totalVotes > 0 && (
                <p>
                  Leading: <strong>{results.leading.name}</strong> —{" "}
                  {((Number(results.leading.votes) / results.totalVotes) * 100).toFixed(1)}%
                </p>
              )}
              <p className="text-xs text-neutral-400">
                Last updated: {new Date(results.lastUpdated).toLocaleTimeString("en-KE", { hour: "2-digit", minute: "2-digit" })} EAT
              </p>
            </div>
          </>
        )}
      </div>

      <p className="mt-4 text-center text-xs text-neutral-500 px-4">{disclaimer}</p>

      <p className="mt-2 text-center text-[10px] uppercase tracking-wide text-neutral-400 font-mono-tag">
        Informal online public opinion poll — not an official election survey.
      </p>

      <div className="mt-6">
        <ShareButtons url={shareUrl} title="Kandara 2027 — Public Opinion Poll" />
      </div>
    </div>
  );
}
