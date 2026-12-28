import { createFileRoute, Link } from "@tanstack/react-router";
import { useEffect, useMemo, useState } from "react";
import { toast } from "sonner";
import { PageTitle, Portrait, fieldClass, primaryBtn, quietBtn } from "@/components/alma/chrome";
import { lookingFor, passions, universities } from "@/lib/alma/catalog";
import { hasPlus, hasPremium, useAlma } from "@/lib/alma/store";

export const Route = createFileRoute("/campus/discover")({ component: Discover });

function Discover() {
  const peopleAll = useAlma((state) => state.people);
  const sessionId = useAlma((state) => state.sessionId);
  const likes = useAlma((state) => state.likes);
  const passes = useAlma((state) => state.passes);
  const blocked = useAlma((state) => state.blocked);
  const budget = useAlma((state) => state.swipeBudget);
  const plus = useAlma((state) => hasPlus(state.accounts.find((item) => item.personId === state.sessionId)));
  const premium = useAlma((state) => hasPremium(state.accounts.find((item) => item.personId === state.sessionId)));
  const admirers = useAlma((state) => state.admirers);
  const lastPass = useAlma((state) => state.lastPass);
  const passStack = useAlma((state) => state.passStack);
  const rewindsDay = useAlma((state) => state.rewindsDay);
  const rewindsUsed = useAlma((state) => state.rewindsUsed);
  const superDay = useAlma((state) => state.superDay);
  const boostedDay = useAlma((state) => state.boostedDay);
  const like = useAlma((state) => state.like);
  const pass = useAlma((state) => state.pass);
  const rewind = useAlma((state) => state.rewind);
  const sendSuper = useAlma((state) => state.sendSuper);
  const deck = useMemo(() => {
    const hidden = new Set([sessionId, ...likes, ...passes, ...blocked].filter(Boolean));
    return peopleAll.filter((person) => !hidden.has(person.id));
  }, [peopleAll, sessionId, likes, passes, blocked]);
  const [school, setSchool] = useState("Any campus");
  const [passion, setPassion] = useState("Any interest");
  const [intent, setIntent] = useState("Anyone");
  const [query, setQuery] = useState("");
  const [onlyInterested, setOnlyInterested] = useState(false);
  const people = deck.filter((person) => {
    if (school !== "Any campus" && person.university !== school) return false;
    if (passion !== "Any interest" && !person.passions.includes(passion)) return false;
    if (intent !== "Anyone" && intent !== person.lookingFor && person.lookingFor !== "All" && intent !== "All") return false;
    if (intent === "All" && person.lookingFor !== "All") return false;
    if (onlyInterested && plus && !admirers.includes(person.id)) return false;
    const needle = query.trim().toLowerCase();
    if (needle && !`${person.name} ${person.course}`.toLowerCase().includes(needle)) return false;
    return true;
  });
  const person = people[0];

  useEffect(() => {
    const onKey = (event: KeyboardEvent) => {
      if (!person) return;
      const tag = (event.target as HTMLElement | null)?.tagName;
      if (tag === "INPUT" || tag === "SELECT" || tag === "TEXTAREA") return;
      if (event.key === "ArrowLeft" || event.key === "ArrowRight") event.preventDefault();
      if (event.key === "ArrowLeft") {
        void (async () => {
          const result = await pass(person.id);
          toast(result.error ? result.error : result.limited ? "Daily introductions are used up." : `Not now for ${person.name}.`);
        })();
      }
      if (event.key === "ArrowRight") {
        void (async () => {
          const result = await like(person.id);
          toast(
            result.error
              ? result.error
              : result.limited
                ? "Daily introductions are used up."
                : result.match
                  ? `You and ${person.name} can talk.`
                  : `Saved interest in ${person.name}.`,
          );
        })();
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [person, like, pass]);

  return (
    <div>
      <PageTitle
        kicker="Discover"
        title="One person at a time."
        text="Arrow left passes. Arrow right connects. Buttons stay available if you do not use a keyboard."
      />
      <div className="mb-4 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
        <label className="grid gap-1 text-sm font-semibold">
          Search
          <input
            className={fieldClass}
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            placeholder="Name or course"
            type="search"
          />
        </label>
        <label className="grid gap-1 text-sm font-semibold">
          Campus
          <select className={fieldClass} value={school} onChange={(event) => setSchool(event.target.value)}>
            <option>Any campus</option>
            {universities.map((item) => (
              <option key={item}>{item}</option>
            ))}
          </select>
        </label>
        <label className="grid gap-1 text-sm font-semibold">
          Interest
          <select className={fieldClass} value={passion} onChange={(event) => setPassion(event.target.value)}>
            <option>Any interest</option>
            {passions.map((item) => (
              <option key={item}>{item}</option>
            ))}
          </select>
        </label>
        <label className="grid gap-1 text-sm font-semibold">
          Here for
          <select className={fieldClass} value={intent} onChange={(event) => setIntent(event.target.value)}>
            <option>Anyone</option>
            {lookingFor.map((item) => (
              <option key={item}>{item}</option>
            ))}
          </select>
        </label>
        {plus ? (
          <div className="flex items-end">
            <button
              type="button"
              aria-pressed={onlyInterested}
              className={`${onlyInterested ? primaryBtn : quietBtn} w-full`}
              onClick={() => setOnlyInterested((value) => !value)}
            >
              Already interested
            </button>
          </div>
        ) : (
          <div className="flex items-end">
            <Link to="/campus/plus" className={`${quietBtn} w-full`}>
              See who is interested
            </Link>
          </div>
        )}
      </div>
      <div className="mb-4 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <p className="text-sm text-muted" role="status">
          {budget} introductions left today
          {boostedDay === new Date().toISOString().slice(0, 10) ? " · First in line until midnight." : ""}
        </p>
        <div className="flex flex-col gap-2 sm:flex-row">
          {plus && (lastPass || passStack.length > 0) ? (
            <button
              type="button"
              className={quietBtn}
              onClick={() => {
                void (async () => {
                  const result = await rewind();
                  toast(result.ok ? "That pass is back in the deck." : result.error);
                })();
              }}
            >
              {premium
                ? `Rewind · ${Math.max(0, 5 - (rewindsDay === new Date().toISOString().slice(0, 10) ? rewindsUsed : 0))} left`
                : "Rewind last pass"}
            </button>
          ) : null}
          {budget <= 0 && !premium ? (
            <Link to="/campus/plus" className="self-start text-sm font-semibold text-clay underline">
              {plus ? "Raise today's limit with Alma Premium" : "Raise today's limit with Alma Plus"}
            </Link>
          ) : null}
        </div>
      </div>
      {!person ? (
        <div className="rounded-card border border-line bg-surface p-8">
          <h2 className="text-3xl">No one left in this filter</h2>
          <p className="mt-2 text-muted">Widen the campus or interest, or come back after the daily set refreshes.</p>
        </div>
      ) : (
        <article className="grid max-w-3xl gap-6 rounded-card border border-line bg-surface p-5 md:grid-cols-[12rem_1fr]" aria-keyshortcuts="ArrowLeft ArrowRight">
          <Portrait person={person} className="h-48 w-full rounded-2xl md:h-full" />
          <div>
            <h2 className="text-3xl">
              {person.name}, {person.age}
            </h2>
            <p className="mt-1 text-muted">
              {person.course} · {person.university}
            </p>
            <p className="mt-4">{person.about}</p>
            <p className="mt-4 text-sm font-semibold text-clay">{person.passions.join(" · ")}</p>
            <p className="mt-4 text-sm text-muted">{person.prompt}</p>
            <p className="font-semibold">{person.answer}</p>
            <p className="mt-2 text-sm text-muted">Here for {person.lookingFor.toLowerCase()}.</p>
            <div className="mt-6 flex flex-col gap-3 sm:flex-row">
              <button
                type="button"
                className={quietBtn}
                onClick={() => {
                  void (async () => {
                    const result = await pass(person.id);
                    toast(result.error ? result.error : result.limited ? "Daily introductions are used up." : `Not now for ${person.name}.`);
                  })();
                }}
              >
                Not now
              </button>
              <Link to="/campus/people/$id" params={{ id: person.id }} className={quietBtn}>
                Open profile
              </Link>
              <button
                type="button"
                className={primaryBtn}
                onClick={() => {
                  void (async () => {
                    const result = await like(person.id);
                    toast(
                      result.error
                        ? result.error
                        : result.limited
                          ? "Daily introductions are used up."
                          : result.match
                            ? `You and ${person.name} can talk.`
                            : "Interest saved.",
                    );
                  })();
                }}
              >
                Connect
              </button>
              {premium ? (
                <button
                  type="button"
                  className={quietBtn}
                  disabled={superDay === new Date().toISOString().slice(0, 10)}
                  onClick={() => {
                    void (async () => {
                      const result = await sendSuper(person.id);
                      toast(
                        result.ok
                          ? result.match
                            ? `You and ${person.name.split(" ")[0]} can talk.`
                            : `${person.name.split(" ")[0]} will see a priority introduction.`
                          : result.error,
                      );
                    })();
                  }}
                >
                  {superDay === new Date().toISOString().slice(0, 10) ? "Priority introduction used" : "Priority introduction"}
                </button>
              ) : null}
            </div>
          </div>
        </article>
      )}
    </div>
  );
}
