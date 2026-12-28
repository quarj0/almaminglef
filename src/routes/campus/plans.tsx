import { createFileRoute, Link } from "@tanstack/react-router";
import { useState } from "react";
import { toast } from "sonner";
import { Field, fieldClass, PageTitle, Portrait, primaryBtn, quietBtn } from "@/components/alma/chrome";
import { campusPlans, planKinds } from "@/lib/alma/catalog";
import { roomOn } from "@/lib/alma/room";
import { hasPlus, hasPremium, holdActive, useAlma } from "@/lib/alma/store";
import type { BoardPlan, HostedPlan, Person } from "@/lib/alma/types";

export const Route = createFileRoute("/campus/plans")({ component: PlansPage });

type Listed = BoardPlan | (typeof campusPlans)[number] | (HostedPlan & { detail: string; week: "this"; phase: "open"; plusOnly: false; attendees: string[] });

function seatsUsed(plan: { attendees: readonly string[]; count?: number }, going: boolean, meId?: string) {
  if (typeof plan.count === "number") return plan.count;
  if (going && meId && !plan.attendees.includes(meId)) return plan.attendees.length + 1;
  return plan.attendees.length;
}

function PlansPage() {
  const me = useAlma((state) => state.people.find((person) => person.id === state.sessionId));
  const people = useAlma((state) => state.people);
  const going = useAlma((state) => state.going);
  const holds = useAlma((state) => state.holds);
  const marks = useAlma((state) => state.marks);
  const hosted = useAlma((state) => state.hosted);
  const plus = useAlma((state) => hasPlus(state.accounts.find((item) => item.personId === state.sessionId)));
  const premium = useAlma((state) => hasPremium(state.accounts.find((item) => item.personId === state.sessionId)));
  const hostedMonth = useAlma((state) => state.accounts.find((item) => item.personId === state.sessionId)?.hostedMonth ?? "");
  const hostedWeek = useAlma((state) => state.accounts.find((item) => item.personId === state.sessionId)?.hostedWeek ?? "");
  const toggleGoing = useAlma((state) => state.toggleGoing);
  const markPerson = useAlma((state) => state.markPerson);
  const hostPlan = useAlma((state) => state.hostPlan);
  const planBoard = useAlma((state) => state.planBoard);
  const [kind, setKind] = useState("All");
  const [mine, setMine] = useState(false);
  const [hosting, setHosting] = useState(false);
  const [hostError, setHostError] = useState("");
  const [draft, setDraft] = useState({ title: "", when: "", place: "", lit: "", leave: "", kind: "Hangout", spots: "8" });
  const month = new Date().toISOString().slice(0, 7);
  const hostedThisWeek = Boolean(hostedWeek) && Date.now() - new Date(`${hostedWeek}T00:00:00`).getTime() < 7 * 24 * 60 * 60 * 1000;
  const canHost = plus && (premium ? !hostedThisWeek : hostedMonth !== month);

  const hostedListed: Listed[] = hosted.map((plan) => ({
    ...plan,
    detail: `${plan.leave} Meet at ${plan.lit}.`,
    week: "this" as const,
    phase: "open" as const,
    plusOnly: false as const,
    attendees: [],
  }));
  const liveBoard = roomOn() && planBoard.length > 0;
  const all: Listed[] = liveBoard ? planBoard : [...campusPlans, ...hostedListed];
  const open = all.filter((plan) => plan.week === "this" && !plan.plusOnly && plan.phase === "open");
  const plans = open.filter((plan) => {
    if (kind !== "All" && plan.kind !== kind) return false;
    if (mine && me && !plan.campus.includes(me.university)) return false;
    return true;
  });
  const early = all.filter((plan) => plan.week === "next");
  const rooms = all.filter((plan) => plan.plusOnly);
  const after = all.filter((plan) => plan.phase === "after");

  const join = (planId: string) => {
    void (async () => {
      const result = await toggleGoing(planId);
      if (!result.ok) toast(result.error);
      else if (result.heldUntil) toast("Your seat is held for an hour.");
    })();
  };

  return (
    <div>
      <PageTitle
        kicker="Campus plans"
        title="Meet in a room before you meet in a chat."
        text="Showing up is free. Alma Plus shows who is going, holds a seat when a plan is nearly full, and opens the smaller rooms."
      />
      <div className="mb-5 flex flex-col gap-3 sm:flex-row sm:flex-wrap sm:items-center">
        <div className="flex flex-wrap gap-2" role="group" aria-label="Kind of plan">
          {["All", ...planKinds].map((item) => (
            <button key={item} type="button" aria-pressed={kind === item} className={kind === item ? primaryBtn : quietBtn} onClick={() => setKind(item)}>
              {item}
            </button>
          ))}
        </div>
        <button type="button" className={mine ? primaryBtn : quietBtn} aria-pressed={mine} onClick={() => setMine((value) => !value)}>
          My campus
        </button>
        {canHost ? (
          <button type="button" className={quietBtn} aria-expanded={hosting} onClick={() => setHosting((openForm) => !openForm)}>
            Host a plan
          </button>
        ) : null}
      </div>
      {hosting && me ? (
        <form
          className="mb-6 grid gap-4 rounded-card border border-line bg-surface p-5"
          onSubmit={(event) => {
            event.preventDefault();
            void (async () => {
              const result = await hostPlan({ ...draft, spots: Number(draft.spots) });
              if (!result.ok) {
                setHostError(result.error);
                return;
              }
              setHostError("");
              setHosting(false);
              toast.success("Your plan is listed. You are already going.");
            })();
          }}
        >
          <h2 className="text-2xl">{premium ? "One plan this week" : "One plan this month"}</h2>
          <p className="text-sm text-muted">It stays on {me.university}. Free students can attend. Name a real place, the light you will meet under, and how someone leaves early.</p>
          {hostError ? (
            <p className="text-sm font-semibold text-danger" role="alert">
              {hostError}
            </p>
          ) : null}
          <Field id="host-title" label="Title">
            <input className={fieldClass} required value={draft.title} onChange={(event) => setDraft({ ...draft, title: event.target.value })} />
          </Field>
          <Field id="host-when" label="When">
            <input className={fieldClass} required placeholder="Thursday · 6:00 pm" value={draft.when} onChange={(event) => setDraft({ ...draft, when: event.target.value })} />
          </Field>
          <Field id="host-place" label="Place">
            <input className={fieldClass} required value={draft.place} onChange={(event) => setDraft({ ...draft, place: event.target.value })} />
          </Field>
          <Field id="host-lit" label="Lit meeting point">
            <input className={fieldClass} required value={draft.lit} onChange={(event) => setDraft({ ...draft, lit: event.target.value })} />
          </Field>
          <Field id="host-leave" label="How to leave early">
            <input className={fieldClass} required value={draft.leave} onChange={(event) => setDraft({ ...draft, leave: event.target.value })} />
          </Field>
          <div className="grid gap-4 sm:grid-cols-2">
            <Field id="host-kind" label="Kind">
              <select className={fieldClass} value={draft.kind} onChange={(event) => setDraft({ ...draft, kind: event.target.value })}>
                {planKinds.map((item) => (
                  <option key={item}>{item}</option>
                ))}
              </select>
            </Field>
            <Field id="host-spots" label="Seats" hint="Between 4 and 20.">
              <input className={fieldClass} inputMode="numeric" min={4} max={20} value={draft.spots} onChange={(event) => setDraft({ ...draft, spots: event.target.value })} />
            </Field>
          </div>
          <button type="submit" className={`${primaryBtn} self-start`}>
            List this plan
          </button>
        </form>
      ) : null}
      {plans.length === 0 ? (
        <p className="text-muted">Nothing on that filter this week. Try every campus.</p>
      ) : (
        <ul className="grid gap-4 lg:grid-cols-2">
          {plans.map((plan) => (
            <PlanCard key={plan.id} plan={plan} people={people} meId={me?.id} going={going.includes(plan.id)} plus={plus} hold={holdActive(holds, plan.id)} onJoin={() => join(plan.id)} />
          ))}
        </ul>
      )}

      <section className="mt-10" aria-labelledby="after">
        <h2 id="after" className="text-2xl">
          After the plan
        </h2>
        <p className="mt-2 max-w-2xl text-muted">For a day, mark one person you wanted to keep talking to. A chat opens only if you both do. Plus can see that a mark arrived before you answer.</p>
        <ul className="mt-4 grid gap-4">
          {after.map((plan) => {
            const went = Boolean(me && ((plan.attendees as readonly string[]).includes(me.id) || going.includes(plan.id)));
            const mine = marks.find((mark) => mark.planId === plan.id && mark.fromId === me?.id);
            const incoming = marks.find((mark) => mark.planId === plan.id && mark.toId === me?.id && mark.fromId !== me?.id);
            const mutual = Boolean(mine && marks.some((mark) => mark.planId === plan.id && mark.fromId === mine.toId && mark.toId === me?.id));
            const guests = plan.attendees
              .map((id) => people.find((person) => person.id === id))
              .filter((person): person is Person => person !== undefined && person.id !== me?.id);
            return (
              <li key={plan.id} className="rounded-card border border-line bg-surface p-5">
                <p className="text-sm font-semibold uppercase tracking-wide text-clay">{plan.when}</p>
                <h3 className="mt-2 text-2xl">{plan.title}</h3>
                <p className="mt-2 text-muted">{plan.detail}</p>
                {!went ? <p className="mt-3 text-sm">You were not on this one.</p> : null}
                {went && plus && incoming && !mutual ? <p className="mt-3 text-sm font-semibold">Someone from this plan marked you. A chat opens if you mark them too.</p> : null}
                {went && mine && !mutual ? <p className="mt-3 text-sm">Marked. A chat opens if they mark you too.</p> : null}
                {went && mutual && mine ? (
                  <Link to="/campus/messages" search={{ with: mine.toId }} className={`${primaryBtn} mt-4`}>
                    You can talk
                  </Link>
                ) : null}
                {went && !mutual ? (
                  <div className="mt-4 flex flex-col gap-2 sm:flex-row sm:flex-wrap">
                    {guests.map((person) => (
                      <button
                        key={person!.id}
                        type="button"
                        aria-pressed={mine?.toId === person!.id}
                        className={mine?.toId === person!.id ? primaryBtn : quietBtn}
                        onClick={() => {
                          void (async () => {
                            const result = await markPerson(plan.id, person!.id);
                            if (!result.ok) toast(result.error);
                            else toast(result.mutual ? "You both marked each other." : `Marked ${person!.name.split(" ")[0]}.`);
                          })();
                        }}
                      >
                        {person!.name.split(" ")[0]}
                      </button>
                    ))}
                  </div>
                ) : null}
              </li>
            );
          })}
        </ul>
      </section>

      <section className="mt-10" aria-labelledby="rooms">
        <h2 id="rooms" className="text-2xl">
          Smaller rooms
        </h2>
        {plus ? (
          <ul className="mt-4 grid gap-4 lg:grid-cols-2">
            {rooms.map((plan) => (
              <PlanCard key={plan.id} plan={plan} people={people} meId={me?.id} going={going.includes(plan.id)} plus hold={holdActive(holds, plan.id)} onJoin={() => join(plan.id)} />
            ))}
          </ul>
        ) : (
          <div className="mt-4 rounded-card border border-clay bg-surface p-5">
            <p className="font-semibold">A table of eight, a study pair, and a two-campus dinner.</p>
            <p className="mt-2 text-muted">These stay off the public list. Seats are capped, and the meeting point stays lit.</p>
            <Link to="/campus/plus" className={`${primaryBtn} mt-4`}>
              Open smaller rooms
            </Link>
          </div>
        )}
      </section>

      <section className="mt-10" aria-labelledby="early">
        <h2 id="early" className="text-2xl">
          Next week
        </h2>
        {plus ? (
          <ul className="mt-4 grid gap-4 lg:grid-cols-2">
            {early.map((plan) => (
              <PlanCard key={plan.id} plan={plan} people={people} meId={me?.id} going={going.includes(plan.id)} plus hold={holdActive(holds, plan.id)} onJoin={() => join(plan.id)} early />
            ))}
          </ul>
        ) : (
          <p className="mt-2 text-muted">Plus sees next week's plans today. Everyone else sees them tomorrow.</p>
        )}
      </section>
    </div>
  );
}

function PlanCard({
  plan,
  people,
  meId,
  going,
  plus,
  hold,
  onJoin,
  early,
}: {
  plan: Listed;
  people: Person[];
  meId?: string;
  going: boolean;
  plus: boolean;
  hold?: { until: string; personId: string };
  onJoin: () => void;
  early?: boolean;
}) {
  const attendees = plan.attendees as readonly string[];
  const used = seatsUsed(plan, going, meId);
  const guests = attendees.map((id) => people.find((person) => person.id === id)).filter((person): person is Person => Boolean(person));
  const me = people.find((person) => person.id === meId);
  const shown = going && me && !attendees.includes(meId ?? "") ? [...guests, me] : guests;
  const heldClock = hold ? new Date(hold.until).toLocaleTimeString("en-GB", { hour: "numeric", minute: "2-digit" }) : "";
  return (
    <li className="flex flex-col rounded-card border border-line bg-surface p-5">
      <p className="text-sm font-semibold uppercase tracking-wide text-clay">
        {early ? "Early · " : ""}
        {plan.kind} · {plan.when}
      </p>
      <h2 className="mt-2 text-2xl">{plan.title}</h2>
      <p className="mt-2 text-muted">{plan.detail}</p>
      <p className="mt-3 text-sm">
        {plan.place}
        <span className="text-muted"> · {plan.campus}</span>
      </p>
      {"lit" in plan && plan.lit ? <p className="mt-1 text-sm text-muted">Meet under {plan.lit}.</p> : null}
      <p className="mt-1 text-sm text-muted">
        {used} of {plan.spots} places spoken for
        {hold && hold.personId !== meId ? ` · last seat held until ${heldClock}` : ""}
        {hold && hold.personId === meId ? ` · your seat is held until ${heldClock}` : ""}
      </p>
      {plus ? (
        <ul className="mt-3 grid gap-2">
          {shown.map((person) => (
            <li key={person.id} className="flex items-center gap-3 text-sm">
              <Portrait person={person} className="size-8 rounded-full text-xs" />
              <span>
                <span className="font-semibold">{person.name}</span>
                <span className="text-muted"> · {person.year} · {person.university}</span>
              </span>
            </li>
          ))}
        </ul>
      ) : (
        <p className="mt-3 text-sm">
          {used} going.{" "}
          <Link to="/campus/plus" className="font-semibold text-clay underline">
            Names are on Alma Plus
          </Link>
        </p>
      )}
      <button type="button" className={`${going ? quietBtn : primaryBtn} mt-4 self-start`} onClick={onJoin}>
        {going ? "You're going" : "I'll be there"}
      </button>
    </li>
  );
}
