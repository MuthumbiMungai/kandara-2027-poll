import { isAdminAuthenticated } from "@/lib/security";
import { getPollResults, getVotesOverTime, getPollBySlug } from "@/lib/db";
import AdminLogin from "@/components/AdminLogin";
import AdminDashboard from "@/components/AdminDashboard";

const POLL_SLUG = "kandara-party-preference";

export default async function AdminPage() {
  const authed = await isAdminAuthenticated();

  if (!authed) {
    return <AdminLogin />;
  }

  const results = await getPollResults(POLL_SLUG);
  const poll = await getPollBySlug(POLL_SLUG);
  const activity = poll ? await getVotesOverTime(poll.id) : [];

  if (!results) {
    return (
      <main className="min-h-screen flex items-center justify-center px-5">
        <p className="text-neutral-600">Poll not found. Run the database migration first.</p>
      </main>
    );
  }

  return <AdminDashboard results={results} activity={activity} />;
}

export const dynamic = "force-dynamic";
