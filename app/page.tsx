import Header from "@/components/Header";
import PollCard from "@/components/PollCard";
import { getPollBySlug } from "@/lib/db";

const POLL_SLUG = "kandara-party-preference";

export default async function HomePage() {
  const poll = await getPollBySlug(POLL_SLUG);

  return (
    <main className="min-h-screen pb-10">
      <Header />
      {poll ? (
        <PollCard slug={poll.slug} question={poll.question} disclaimer={poll.disclaimer} />
      ) : (
        <div className="max-w-md mx-auto px-5 text-center">
          <div className="bg-white rounded-2xl border border-[color:var(--kd-line)] p-6">
            <p className="text-neutral-600 text-sm">
              The poll hasn&apos;t been set up yet. Run the database migration to get started
              (<code className="font-mono-tag text-xs">npm run migrate</code>).
            </p>
          </div>
        </div>
      )}
    </main>
  );
}

export const dynamic = "force-dynamic";
