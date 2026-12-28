import { createFileRoute, Link } from "@tanstack/react-router";
import { useState } from "react";
import { toast } from "sonner";
import { Field, fieldClass, PageTitle, Portrait, primaryBtn, quietBtn } from "@/components/alma/chrome";
import { circles, circleSubjects } from "@/lib/alma/catalog";
import { roomOn } from "@/lib/alma/room";
import { hasPlus, hasPremium, useAlma } from "@/lib/alma/store";
import type { Person } from "@/lib/alma/types";

export const Route = createFileRoute("/campus/groups")({ component: GroupsPage });

type Room = {
  id: string;
  title: string;
  detail: string;
  members: string[];
  count?: number;
  hostId?: string;
  campus?: string;
  subject?: string;
};

function GroupsPage() {
  const me = useAlma((state) => state.people.find((person) => person.id === state.sessionId));
  const people = useAlma((state) => state.people);
  const joined = useAlma((state) => state.circles);
  const plus = useAlma((state) => hasPlus(state.accounts.find((item) => item.personId === state.sessionId)));
  const premium = useAlma((state) => hasPremium(state.accounts.find((item) => item.personId === state.sessionId)));
  const started = useAlma((state) => state.started);
  const circleBoard = useAlma((state) => state.circleBoard);
  const circleMonth = useAlma((state) => state.accounts.find((item) => item.personId === state.sessionId)?.circleMonth ?? "");
  const toggleCircle = useAlma((state) => state.toggleCircle);
  const startCircle = useAlma((state) => state.startCircle);
  const [view, setView] = useState<"All" | "Alma" | "Student-started">("All");
  const [mine, setMine] = useState(false);
  const [starting, setStarting] = useState(false);
  const [title, setTitle] = useState("");
  const [detail, setDetail] = useState("");
  const [subject, setSubject] = useState<string>(circleSubjects[0]);
  const [startError, setStartError] = useState("");
  const month = new Date().toISOString().slice(0, 7);
  const liveBoard = roomOn() && circleBoard.length > 0;
  const alma: Room[] = liveBoard
    ? circleBoard.filter((circle) => !circle.hostId).map((circle) => ({
        id: circle.id,
        title: circle.title,
        detail: circle.detail,
        members: circle.members,
        count: circle.count,
      }))
    : circles.map((circle) => ({
        id: circle.id,
        title: circle.title,
        detail: circle.detail,
        members: [...circle.members],
      }));
  const hosted: Room[] = liveBoard
    ? circleBoard.filter((circle) => circle.hostId).map((circle) => ({
        id: circle.id,
        title: circle.title,
        detail: circle.detail,
        members: circle.members,
        count: circle.count,
        hostId: circle.hostId,
        campus: circle.campus,
        subject: circle.subject,
      }))
    : started.map((circle) => ({
        id: circle.id,
        title: circle.title,
        detail: circle.detail,
        members: circle.members,
        hostId: circle.hostId,
        campus: circle.campus,
        subject: circle.subject,
      }));
  const rooms = [...(view === "Student-started" ? [] : alma), ...(view === "Alma" ? [] : hosted)].filter(
    (circle) => !mine || joined.includes(circle.id),
  );

  return (
    <div>
      <PageTitle
        kicker="Circles"
        title="Sit with students who study the same thing."
        text="Alma lists the standing rooms. Premium students can start one more circle a month. Plus can join either, and see who is already in."
      />
      <div className="mb-5 flex flex-col gap-3 sm:flex-row sm:flex-wrap">
        <div className="flex flex-wrap gap-2" role="group" aria-label="Which circles">
          {(["All", "Alma", "Student-started"] as const).map((item) => (
            <button key={item} type="button" aria-pressed={view === item} className={view === item ? primaryBtn : quietBtn} onClick={() => setView(item)}>
              {item}
            </button>
          ))}
        </div>
        <button type="button" className={mine ? primaryBtn : quietBtn} aria-pressed={mine} onClick={() => setMine((value) => !value)}>
          Circles I joined
        </button>
        {premium && circleMonth !== month ? (
          <button type="button" className={quietBtn} aria-expanded={starting} onClick={() => setStarting((open) => !open)}>
            Start a circle
          </button>
        ) : null}
      </div>
      {premium && circleMonth === month ? <p className="mb-5 text-sm text-muted">You already started a circle this month.</p> : null}
      {starting ? (
        <form
          className="mb-6 grid gap-4 rounded-card border border-line bg-surface p-5"
          onSubmit={(event) => {
            event.preventDefault();
            void (async () => {
              const result = await startCircle(title, detail, subject);
              if (!result.ok) {
                setStartError(result.error);
                return;
              }
              setStartError("");
              setStarting(false);
              setView("Student-started");
              toast.success("Your circle is listed. You are already in it.");
            })();
          }}
        >
          <h2 className="text-2xl">One circle this month</h2>
          <p className="text-sm text-muted">
            It is listed under your name{me ? ` at ${me.university}` : ""}. Plus members can join. Keep it to a subject, not a private chat.
          </p>
          {startError ? (
            <p className="text-sm font-semibold text-danger" role="alert">
              {startError}
            </p>
          ) : null}
          <Field id="circle-title" label="Name">
            <input className={fieldClass} required value={title} onChange={(event) => setTitle(event.target.value)} />
          </Field>
          <Field id="circle-subject" label="Subject">
            <select className={fieldClass} value={subject} onChange={(event) => setSubject(event.target.value)}>
              {circleSubjects.map((item) => (
                <option key={item}>{item}</option>
              ))}
            </select>
          </Field>
          <Field id="circle-detail" label="Who it is for">
            <input className={fieldClass} required value={detail} onChange={(event) => setDetail(event.target.value)} />
          </Field>
          <button type="submit" className={`${primaryBtn} self-start`}>
            List this circle
          </button>
        </form>
      ) : null}
      {!premium ? (
        <p className="mb-5 text-sm text-muted">
          Starting a circle is on{" "}
          <Link to="/campus/plus" className="font-semibold text-clay underline">
            Alma Premium
          </Link>
          . You can still read who started the ones already listed.
        </p>
      ) : null}
      {rooms.length === 0 ? (
        <p className="text-muted">{mine ? "You have not joined a circle in this list." : "Nothing in this list yet."}</p>
      ) : (
        <ul className="grid gap-4 lg:grid-cols-2">
          {rooms.map((circle) => (
            <CircleCard key={circle.id} circle={circle} people={people} meId={me?.id} joined={joined.includes(circle.id)} plus={plus} onToggle={() => {
              void (async () => {
                const result = await toggleCircle(circle.id);
                if (!result.ok) toast(result.error);
              })();
            }} />
          ))}
        </ul>
      )}
    </div>
  );
}

function CircleCard({
  circle,
  people,
  meId,
  joined,
  plus,
  onToggle,
}: {
  circle: Room;
  people: Person[];
  meId?: string;
  joined: boolean;
  plus: boolean;
  onToggle: () => void;
}) {
  const host = circle.hostId ? people.find((person) => person.id === circle.hostId) : undefined;
  const members = circle.members.map((id) => people.find((person) => person.id === id)).filter((person): person is Person => person !== undefined);
  const count = typeof circle.count === "number" ? circle.count : members.length + (joined && meId && !circle.members.includes(meId) ? 1 : 0);
  const shown = joined && meId && !circle.members.includes(meId) ? [...members, people.find((person) => person.id === meId)].filter((person): person is Person => person !== undefined) : members;
  return (
    <li className="flex flex-col rounded-card border border-line bg-surface p-5">
      <p className="text-sm font-semibold uppercase tracking-wide text-clay">{circle.hostId ? "Student-started" : "Alma circle"}</p>
      <h2 className="mt-2 text-2xl">{circle.title}</h2>
      <p className="mt-2 text-muted">{circle.detail}</p>
      {host ? (
        <p className="mt-3 text-sm">
          Started by <span className="font-semibold">{host.id === meId ? "you" : host.name}</span>
          <span className="text-muted">
            {" "}
            · {circle.subject} · {circle.campus}
          </span>
        </p>
      ) : null}
      <p className="mt-3 text-sm text-muted">{count} in the room</p>
      {plus ? (
        <ul className="mt-3 grid gap-2">
          {shown.map((person) => (
            <li key={person.id}>
              <Link to="/campus/people/$id" params={{ id: person.id }} className="flex items-center gap-3 text-sm hover:underline">
                <Portrait person={person} className="size-8 rounded-full text-xs" />
                <span>
                  <span className="font-semibold">{person.name}</span>
                  <span className="text-muted">
                    {" "}
                    · {person.course} · {person.year}
                    {person.id === circle.hostId ? " · host" : ""}
                  </span>
                </span>
              </Link>
            </li>
          ))}
        </ul>
      ) : (
        <p className="mt-3 text-sm">
          Names of members stay hidden.{" "}
          <Link to="/campus/plus" className="font-semibold text-clay underline">
            Join on Alma Plus
          </Link>
        </p>
      )}
      {plus ? (
        <button type="button" className={`${joined ? quietBtn : primaryBtn} mt-4 self-start`} onClick={onToggle}>
          {joined ? "Leave circle" : "Join circle"}
        </button>
      ) : (
        <Link to="/campus/plus" className={`${primaryBtn} mt-4 self-start`}>
          Join with Plus
        </Link>
      )}
    </li>
  );
}
