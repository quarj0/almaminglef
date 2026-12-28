import { createFileRoute, Link } from "@tanstack/react-router";
import { PublicFrame } from "@/components/alma/chrome";

export const Route = createFileRoute("/support")({ component: SupportPage });

const topics = [
  ["I cannot sign in", "Use the username and password from join. Reset is on the sign-in page. The preview account is ama / Campus-2026."],
  ["A conversation will not open", "Messaging starts only after both people say yes. A block closes it. Mute and archive hide it without deleting it."],
  ["Someone should not be in the room", "Open the conversation menu or the profile and use Report or Block. Reports follow the community standards."],
  ["A plan or circle looks locked", "Some rooms are part of Alma Plus or Alma Premium. The plan page says which, and ending a plan does not delete your account."],
  ["I want my information gone", "Settings has Delete account. In this preview that removes the profile from this device. The shared preview profile cannot be deleted."],
];

function SupportPage() {
  return (
    <PublicFrame>
      <article className="mx-auto grid max-w-3xl gap-6 px-4 py-10 sm:px-6">
        <header>
          <p className="text-sm font-semibold uppercase tracking-wide text-clay">Help</p>
          <h1 className="mt-2 text-4xl">Support</h1>
          <p className="mt-3 text-muted">Start here when something in the campus room is stuck. If none of these fit, write to us.</p>
        </header>
        <ol className="grid gap-4">
          {topics.map(([title, text], index) => (
            <li key={title} className="rounded-card border border-line bg-surface p-5">
              <p className="text-sm font-semibold text-clay">0{index + 1}</p>
              <h2 className="mt-1 text-2xl">{title}</h2>
              <p className="mt-2 text-muted">{text}</p>
            </li>
          ))}
        </ol>
        <p className="text-muted">
          Still stuck? <Link to="/contact" className="font-semibold text-ink underline">Contact Alma</Link> or read the{" "}
          <Link to="/safety" className="font-semibold text-ink underline">community standards</Link>.
        </p>
      </article>
    </PublicFrame>
  );
}
