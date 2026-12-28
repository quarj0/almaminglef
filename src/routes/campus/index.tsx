import { createFileRoute, Link } from "@tanstack/react-router";
import { primaryBtn, quietBtn } from "@/components/alma/chrome";
import { campusPlans } from "@/lib/alma/catalog";
import { hasPlus, useAlma } from "@/lib/alma/store";

export const Route = createFileRoute("/campus/")({ component: Overview });

function Overview() {
  const me = useAlma((state) => state.people.find((person) => person.id === state.sessionId));
  const messages = useAlma((state) => state.messages);
  const saved = useAlma((state) => state.saved);
  const views = useAlma((state) => state.views);
  const likes = useAlma((state) => state.likes);
  const admirers = useAlma((state) => state.admirers);
  const going = useAlma((state) => state.going);
  const plus = useAlma((state) => hasPlus(state.accounts.find((item) => item.personId === state.sessionId)));
  if (!me) return null;
  const threads = new Set(messages.map((message) => message.withId)).size;
  const waiting = admirers.filter((id) => !likes.includes(id)).length;
  const cards = [
    ["Open chats", String(threads).padStart(2, "0"), "Keep replies short and specific.", "/campus/messages"],
    ["Saved people", String(saved.length).padStart(2, "0"), "A shortlist, not a scoreboard.", "/campus/saved"],
    ["Profile views", String(views.length).padStart(2, "0"), plus ? "People who opened your story." : "Names stay on Alma Plus.", "/campus/insights"],
    ["Interested", String(waiting).padStart(2, "0"), plus ? "Students who already said yes." : "Unlock the names.", "/campus/plus"],
  ] as const;
  const soon = campusPlans
    .filter((plan) => plan.week === "this" && !plan.plusOnly && plan.phase === "open")
    .sort((a, b) => Number(b.campus === me.university) - Number(a.campus === me.university))
    .slice(0, 2);
  return (
    <div>
      <p className="text-sm font-semibold uppercase tracking-wide text-clay">{me.university}</p>
      <h1 className="mt-2 text-4xl">Welcome back, {me.name.split(" ")[0]}.</h1>
      <p className="mt-3 max-w-xl text-muted">
        {me.course} · {me.year}. Finish your prompt if it is still empty — profiles with a real answer get read.
      </p>
      <div className="mt-8 grid gap-4 sm:grid-cols-2">
        {cards.map(([label, value, text, to]) => (
          <Link key={label} to={to} className="rounded-card border border-line bg-surface p-5 hover:border-clay">
            <p className="text-sm font-semibold text-muted">{label}</p>
            <p className="mt-2 font-display text-4xl">{value}</p>
            <p className="mt-2 text-sm text-ink">{text}</p>
          </Link>
        ))}
      </div>
      <section className="mt-8" aria-labelledby="week">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
          <h2 id="week" className="text-2xl">
            This week on campus
          </h2>
          <Link to="/campus/plans" className="text-sm font-semibold text-clay underline">
            All plans
          </Link>
        </div>
        <ul className="mt-4 grid gap-3 md:grid-cols-2">
          {soon.map((plan) => (
            <li key={plan.id} className="rounded-card border border-line bg-surface p-5">
              <p className="text-sm font-semibold text-clay">
                {plan.kind} · {plan.when}
              </p>
              <p className="mt-2 font-semibold">{plan.title}</p>
              <p className="mt-1 text-sm text-muted">{going.includes(plan.id) ? "You're going." : plan.place}</p>
            </li>
          ))}
        </ul>
      </section>
      <div className="mt-6 flex flex-col gap-3 sm:flex-row">
        <Link to="/campus/discover" className={primaryBtn}>
          See who is around
        </Link>
        <Link to="/campus/plans" className={quietBtn}>
          Campus plans
        </Link>
        <Link to="/campus/groups" className={quietBtn}>
          Circles
        </Link>
        {plus ? null : (
          <Link to="/campus/plus" className={quietBtn}>
            Alma Plus
          </Link>
        )}
      </div>
    </div>
  );
}
