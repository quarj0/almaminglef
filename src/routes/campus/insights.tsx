import { createFileRoute, Link } from "@tanstack/react-router";
import { PageTitle, Portrait, primaryBtn, quietBtn } from "@/components/alma/chrome";
import { hasPlus, hasPremium, useAlma } from "@/lib/alma/store";

export const Route = createFileRoute("/campus/insights")({ component: Insights });

function Insights() {
  const views = useAlma((state) => state.views);
  const people = useAlma((state) => state.people);
  const likes = useAlma((state) => state.likes);
  const reports = useAlma((state) => state.reports);
  const admirers = useAlma((state) => state.admirers);
  const admirerCount = useAlma((state) => state.admirerCount);
  const plus = useAlma((state) => hasPlus(state.accounts.find((item) => item.personId === state.sessionId)));
  const premium = useAlma((state) => hasPremium(state.accounts.find((item) => item.personId === state.sessionId)));
  const savedBy = useAlma((state) => state.savedBy);
  const savedCount = useAlma((state) => state.savedCount);
  const supers = useAlma((state) => state.supers);
  const superCount = useAlma((state) => state.superCount);
  const footprints = useAlma((state) => state.footprints);
  const rows = views.map((view) => ({
    ...view,
    person: view.personId ? people.find((person) => person.id === view.personId) : undefined,
  }));
  const waiting = admirers
    .map((id) => people.find((person) => person.id === id))
    .filter((person) => person && !likes.includes(person.id));
  const waitingTotal = admirers.length > 0 ? waiting.length : admirerCount;
  const savedTotal = savedBy.length > 0 ? savedBy.length : savedCount;
  const superTotal = supers.length > 0 ? supers.length : superCount;
  return (
    <div>
      <PageTitle
        kicker="Insights"
        title="Who looked, and who already said yes."
        text="Free keeps the counts. Alma Plus shows who looked and who is interested. Alma Premium also shows who saved you, and keeps your own visits quiet."
      />
      <dl className="mb-6 grid gap-3 sm:grid-cols-3">
        {[
          ["Views", String(views.length)],
          ["Interested in you", String(waitingTotal)],
          ["You connected", String(likes.length)],
        ].map(([label, value]) => (
          <div key={label} className="rounded-card border border-line bg-surface p-4">
            <dt className="text-sm text-muted">{label}</dt>
            <dd className="font-display text-3xl">{value}</dd>
          </div>
        ))}
      </dl>
      <p className="mb-6 text-sm text-muted">Reports filed: {reports.length}</p>
      <section className="mb-8" aria-labelledby="waiting">
        <h2 id="waiting" className="text-2xl">
          Interested in you
        </h2>
        {waitingTotal === 0 ? <p className="mt-2 text-muted">No one is waiting right now.</p> : null}
        {!plus && waitingTotal > 0 ? (
          <div className="mt-3 rounded-card border border-clay bg-surface p-5">
            <p className="font-semibold">{waitingTotal} students want to connect.</p>
            <p className="mt-2 text-muted">Their names stay hidden until Alma Plus. Connecting from Discover still works if you find them yourself.</p>
            <Link to="/campus/plus" className={`${primaryBtn} mt-4`}>
              See who · GHS 29
            </Link>
          </div>
        ) : (
          <ul className="mt-3 grid gap-3">
            {waiting.map((person) => (
              <li key={person!.id} className="flex flex-col gap-3 rounded-card border border-line bg-surface p-4 sm:flex-row sm:items-center">
                <Portrait person={person!} className="size-12 rounded-full" />
                <div className="flex-1">
                  <p className="font-semibold">{person!.name}</p>
                  <p className="text-sm text-muted">
                    {person!.course} · already interested
                  </p>
                </div>
                <Link to="/campus/people/$id" params={{ id: person!.id }} className={quietBtn}>
                  Open
                </Link>
              </li>
            ))}
          </ul>
        )}
      </section>
      <section className="mb-8" aria-labelledby="saved-you">
        <h2 id="saved-you" className="text-2xl">
          Saved you
        </h2>
        {savedTotal === 0 ? <p className="mt-2 text-muted">No one has saved you yet.</p> : null}
        {!premium && savedTotal > 0 ? (
          <div className="mt-3 rounded-card border border-clay bg-surface p-5">
            <p className="font-semibold">{savedTotal} students saved your profile.</p>
            <p className="mt-2 text-muted">Names are on Alma Premium. Plus still shows who is interested and who looked.</p>
            <Link to="/campus/plus" className={`${primaryBtn} mt-4`}>
              See who saved you · GHS 59
            </Link>
          </div>
        ) : (
          <ul className="mt-3 grid gap-3">
            {savedBy.map((id) => {
              const person = people.find((item) => item.id === id);
              if (!person) return null;
              return (
                <li key={id} className="flex flex-col gap-3 rounded-card border border-line bg-surface p-4 sm:flex-row sm:items-center">
                  <Portrait person={person} className="size-12 rounded-full" />
                  <div className="flex-1">
                    <p className="font-semibold">{person.name}</p>
                    <p className="text-sm text-muted">{person.course} · saved you</p>
                  </div>
                  <Link to="/campus/people/$id" params={{ id }} className={quietBtn}>
                    Open
                  </Link>
                </li>
              );
            })}
          </ul>
        )}
      </section>
      <section className="mb-8" aria-labelledby="stronger">
        <h2 id="stronger" className="text-2xl">
          Priority introductions
        </h2>
        {!plus && superTotal > 0 ? (
          <p className="mt-2 text-muted">{superTotal} priority {superTotal === 1 ? "introduction is" : "introductions are"} waiting. Names are on Alma Plus.</p>
        ) : superTotal === 0 ? (
          <p className="mt-2 text-muted">No priority introduction yet.</p>
        ) : (
          <ul className="mt-3 grid gap-3">
            {supers.map((id) => {
              const person = people.find((item) => item.id === id);
              if (!person) return null;
              return (
                <li key={id} className="flex flex-col gap-3 rounded-card border border-line bg-surface p-4 sm:flex-row sm:items-center">
                  <Portrait person={person} className="size-12 rounded-full" />
                  <div className="flex-1">
                    <p className="font-semibold">{person.name}</p>
                    <p className="text-sm text-muted">Sent a priority introduction. You still choose.</p>
                  </div>
                  <Link to="/campus/people/$id" params={{ id }} className={quietBtn}>
                    Open
                  </Link>
                </li>
              );
            })}
          </ul>
        )}
      </section>
      <section className="mb-8" aria-labelledby="quiet">
        <h2 id="quiet" className="text-2xl">
          Visits you left
        </h2>
        {premium ? (
          <p className="mt-2 text-muted">Quiet browse is on. Opening a profile is not added to their list.</p>
        ) : (
          <p className="mt-2 text-muted">
            {footprints.length === 0
              ? "You have not opened a profile yet. Those visits show on the other student's insights unless you use Alma Premium."
              : `${footprints.length} ${footprints.length === 1 ? "visit is" : "visits are"} visible to those students. Alma Premium keeps the next ones off their list.`}
          </p>
        )}
      </section>
      <section aria-labelledby="looked">
        <h2 id="looked" className="text-2xl">
          Opened your profile
        </h2>
        <ul className="mt-3 grid gap-3">
          {rows.length === 0 ? <li className="text-muted">No one has opened your profile yet.</li> : null}
          {rows.map((row) => (
            <li key={`${row.personId}-${row.at}`} className="flex flex-col gap-3 rounded-card border border-line bg-surface p-4 sm:flex-row sm:items-center">
              {plus && row.person ? <Portrait person={row.person} className="size-12 rounded-full" /> : <span className="grid size-12 place-items-center rounded-full bg-ink text-sm font-semibold text-paper" aria-hidden>?</span>}
              <div className="flex-1">
                <p className="font-semibold">{plus && row.person ? row.person.name : "A student on campus"}</p>
                <p className="text-sm text-muted">
                  Viewed {new Date(row.at).toLocaleDateString("en-GB", { day: "numeric", month: "short" })}
                  {plus ? "" : " · name hidden"}
                </p>
              </div>
              {plus && row.person ? (
                <Link to="/campus/people/$id" params={{ id: row.personId }} className={quietBtn}>
                  Open
                </Link>
              ) : (
                <Link to="/campus/plus" className={quietBtn}>
                  Unlock
                </Link>
              )}
            </li>
          ))}
        </ul>
      </section>
    </div>
  );
}
