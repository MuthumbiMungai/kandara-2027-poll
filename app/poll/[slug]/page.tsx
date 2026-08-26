import Header from "@/components/Header";
import PollCard from "@/components/PollCard";
import { getPollBySlug } from "@/lib/db";
import { notFound } from "next/navigation";

export default async function PollPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const poll = await getPollBySlug(slug);
  if (!poll) notFound();

  return (
    <main className="min-h-screen pb-10">
      <Header />
      <PollCard slug={poll.slug} question={poll.question} disclaimer={poll.disclaimer} />
    </main>
  );
}

export const dynamic = "force-dynamic";
