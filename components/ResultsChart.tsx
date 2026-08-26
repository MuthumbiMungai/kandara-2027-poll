"use client";

import { PollOption } from "@/lib/db";

interface Props {
  options: PollOption[];
  totalVotes: number;
}

const BAR_COLORS = [
  "var(--kd-green)",
  "#7A2E8C",
  "var(--kd-gold)",
  "var(--kd-red)",
  "#1D4E9B",
  "#8A8578",
  "#B0AA9C",
];

export default function ResultsChart({ options, totalVotes }: Props) {
  const sorted = [...options].sort((a, b) => Number(b.votes) - Number(a.votes));

  return (
    <div className="space-y-3">
      {sorted.map((opt, idx) => {
        const pct = totalVotes > 0 ? (Number(opt.votes) / totalVotes) * 100 : 0;
        return (
          <div key={opt.id}>
            <div className="flex justify-between items-baseline mb-1">
              <span className="text-sm font-medium text-[color:var(--kd-ink)]">
                <span className="mr-1.5">{opt.emoji}</span>
                {opt.name}
                {idx === 0 && totalVotes > 0 && (
                  <span className="ml-2 font-mono-tag text-[10px] uppercase text-[color:var(--kd-red)]">
                    Leading
                  </span>
                )}
              </span>
              <span className="text-sm font-mono-tag text-neutral-500">
                {pct.toFixed(1)}% &middot; {opt.votes}
              </span>
            </div>
            <div className="h-3 w-full rounded-full bg-neutral-100 overflow-hidden border border-[color:var(--kd-line)]">
              <div
                className="bar-fill h-full rounded-full"
                style={{ width: `${pct}%`, backgroundColor: BAR_COLORS[idx % BAR_COLORS.length] }}
              />
            </div>
          </div>
        );
      })}
    </div>
  );
}
