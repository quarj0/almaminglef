import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { Compass, MessageCircle, Shield, University } from "lucide-react";
import { Portrait, PublicFrame, primaryBtn, quietBtn } from "@/components/alma/chrome";
import { lookingFor, universities } from "@/lib/alma/catalog";
import { roster } from "@/lib/alma/roster";
import { afterHydration, useAlma } from "@/lib/alma/store";
import { roomOn } from "@/lib/alma/room";

export const Route = createFileRoute("/")({ component: Home });

const reasons: Record<(typeof lookingFor)[number], string> = {
  Friendship: "Someone to walk with after class.",
  Mingle: "Someone to spend a campus hour with.",
  Study: "A partner for the course that is winning.",
  Activities: "A plan, a circle, or a seat at the same event.",
  All: "Open to any of those, without picking one.",
};

const steps = [
  ["1", "Join your campus", "Use your own name and university. The room is for students, 18 and older."],
  ["2", "Say what you are here for", "Friendship, mingle, study, activities, or all. People can filter for the same reason."],
  ["3", "Talk only if it is mutual", "A message opens after you both say yes. Block and report stay on the profile."],
];

const different = [
  [University, "Your campus, not every city", "The first room is Ghanaian universities. You meet students who share a campus week."],
  [Compass, "A reason, not a score", "Profiles lead with course, year, and a prompt. There is no rating and no endless stack."],
  [MessageCircle, "Mutual before a chat", "Interest is quiet until both people choose it. No one can message a stranger."],
  [Shield, "Leave without a speech", "Mute, archive, block, report, and delete are part of the product, not a settings hunt."],
];

const questions = [
  ["Who can join?", "University students who are 18 or older. You finish campus, course, and year after you create the account."],
  ["What can I use this for?", "Friendship, mingle, study, activities, or all of those. You choose, and other students can look for the same reason."],
  ["When does a chat open?", "Only after both people say yes. Until then, there is nothing to reply to."],
  ["What does it cost?", "Looking around is free, with a daily introduction limit. Alma Plus and Alma Premium are optional."],
  ["Can I leave?", "Yes. Block and report are on every profile and every chat. You can delete the account from settings."],
];

function Home() {
  const preview = useAlma((state) => state.preview);
  const navigate = useNavigate();
  const sample = roster.find((person) => person.id === "ama") ?? roster[0];
  const nearby = roster.filter((person) => person.id !== sample.id).slice(0, 2);

  return (
    <PublicFrame>
      <section className="mx-auto grid max-w-6xl items-center gap-10 px-4 py-8 sm:px-6 lg:grid-cols-[1.05fr_0.95fr] lg:py-16">
        <div>
          <p className="text-sm font-semibold uppercase tracking-wide text-clay">Students only · 18 and older</p>
          <h1 className="mt-3 max-w-xl text-5xl sm:text-6xl">Everyone here goes to a campus you know.</h1>
          <p className="mt-5 max-w-xl text-lg text-muted">
            Alma Mingle is the campus room for friendship, mingle, study, activities, or all of them.
          </p>
          <div className="mt-8 flex flex-col gap-3 sm:flex-row">
            <Link to="/join" className={`${primaryBtn} w-full sm:w-auto`}>
              Join your campus
            </Link>
            {roomOn() ? (
              <Link to="/sign-in" className={`${quietBtn} w-full sm:w-auto`}>
                Sign in
              </Link>
            ) : (
            <button
              type="button"
              className={`${quietBtn} w-full sm:w-auto`}
              onClick={() => {
                afterHydration(() => {
                  preview();
                  navigate({ to: "/campus" });
                });
              }}
            >
              Look around first
            </button>
            )}
          </div>
          <ul className="mt-6 flex flex-wrap gap-2 text-sm font-semibold">
            {["Same campuses", "Mutual chat", "Block and report"].map((item) => (
              <li key={item} className="rounded-full border border-line bg-surface px-3 py-1.5">
                {item}
              </li>
            ))}
          </ul>
        </div>
        <div className="grid gap-3" aria-label="Example profiles">
          <article className="rounded-card border border-line bg-surface p-5">
            <div className="flex items-center gap-4">
              <Portrait person={sample} className="size-16 rounded-2xl text-2xl" />
              <div>
                <h2 className="text-2xl">{sample.name.split(" ")[0]}, {sample.age}</h2>
                <p className="text-sm text-muted">{sample.course} · {sample.year}</p>
              </div>
            </div>
            <p className="mt-4 text-sm font-semibold uppercase tracking-wide text-clay">Here for {sample.lookingFor.toLowerCase()}</p>
            <p className="mt-2 font-display text-2xl">{sample.prompt}</p>
            <p className="mt-2 text-muted">{sample.answer}</p>
            <p className="mt-4 text-sm text-muted">{sample.university}</p>
          </article>
          <ul className="grid gap-3 sm:grid-cols-2">
            {nearby.map((person) => (
              <li key={person.id} className="rounded-2xl border border-line bg-surface p-4">
                <div className="flex items-center gap-3">
                  <Portrait person={person} className="size-10 rounded-full" />
                  <div>
                    <p className="font-semibold">{person.name.split(" ")[0]}</p>
                    <p className="text-sm text-muted">Here for {person.lookingFor.toLowerCase()}</p>
                  </div>
                </div>
              </li>
            ))}
          </ul>
        </div>
      </section>

      <section className="border-y border-line bg-surface" aria-labelledby="reasons">
        <div className="mx-auto max-w-6xl px-4 py-12 sm:px-6">
          <h2 id="reasons" className="max-w-xl text-3xl">Say what you are here for. Other students can look for the same thing.</h2>
          <ul className="mt-8 grid gap-3 sm:grid-cols-2 lg:grid-cols-5">
            {lookingFor.map((item) => (
              <li key={item} className="rounded-card border border-line bg-paper p-4">
                <h3 className="text-xl">{item}</h3>
                <p className="mt-2 text-sm text-muted">{reasons[item]}</p>
              </li>
            ))}
          </ul>
        </div>
      </section>

      <section className="mx-auto max-w-6xl px-4 py-12 sm:px-6" aria-labelledby="how">
        <h2 id="how" className="text-3xl">Three steps, then you are in the room.</h2>
        <ol className="mt-8 grid gap-4 md:grid-cols-3">
          {steps.map(([number, title, text]) => (
            <li key={number} className="rounded-card border border-line bg-surface p-5">
              <p className="font-display text-3xl text-clay">{number}</p>
              <h3 className="mt-3 text-2xl">{title}</h3>
              <p className="mt-2 text-muted">{text}</p>
            </li>
          ))}
        </ol>
      </section>

      <section className="border-y border-line bg-surface" aria-labelledby="different">
        <div className="mx-auto max-w-6xl px-4 py-12 sm:px-6">
          <h2 id="different" className="max-w-2xl text-3xl">A campus room, with a reason.</h2>
          <ul className="mt-8 grid gap-4 md:grid-cols-2">
            {different.map(([Icon, title, text]) => (
              <li key={String(title)} className="rounded-card border border-line bg-paper p-5">
                <Icon className="size-6 text-clay" aria-hidden />
                <h3 className="mt-4 text-2xl">{String(title)}</h3>
                <p className="mt-2 text-muted">{String(text)}</p>
              </li>
            ))}
          </ul>
        </div>
      </section>

      <section className="mx-auto max-w-6xl px-4 py-12 sm:px-6" aria-labelledby="schools">
        <h2 id="schools" className="text-3xl">The first room</h2>
        <p className="mt-3 max-w-2xl text-muted">{universities.length} campuses to start. You pick yours when you join.</p>
        <ul className="mt-6 flex flex-wrap gap-2">
          {universities.map((school) => (
            <li key={school} className="rounded-full border border-line bg-surface px-4 py-2 text-sm">
              {school}
            </li>
          ))}
        </ul>
      </section>

      <section className="border-y border-line bg-surface" aria-labelledby="plans">
        <div className="mx-auto max-w-6xl px-4 py-12 sm:px-6">
          <h2 id="plans" className="text-3xl">Free to start. Pay only if you want more room.</h2>
          <div className="mt-8 grid gap-4 lg:grid-cols-3">
            {[
              ["Free", "GHS 0", "Discover, 20 introductions a day, and messages only when both people say yes."],
              ["Alma Plus", "GHS 29 / month", "See who is interested, rewind once, join circles, and host one plan a month."],
              ["Alma Premium", "GHS 59 / month", "A higher daily limit, more rewinds, who saved you, one priority introduction a day, and quiet visits."],
            ].map(([name, price, text]) => (
              <article key={name} className="rounded-card border border-line bg-paper p-5">
                <h3 className="text-2xl">{name}</h3>
                <p className="mt-1 text-sm font-semibold text-clay">{price}</p>
                <p className="mt-3 text-muted">{text}</p>
              </article>
            ))}
          </div>
        </div>
      </section>

      <section className="mx-auto max-w-3xl px-4 py-12 sm:px-6" aria-labelledby="questions">
        <h2 id="questions" className="text-3xl">Before you join</h2>
        <div className="mt-6 divide-y divide-line border-y border-line">
          {questions.map(([question, answer]) => (
            <details key={question} className="group py-4">
              <summary className="cursor-pointer text-lg font-semibold">{question}</summary>
              <p className="mt-2 text-muted">{answer}</p>
            </details>
          ))}
        </div>
        <div className="mt-8 flex flex-col gap-3 sm:flex-row">
          <Link to="/join" className={`${primaryBtn} w-full sm:w-auto`}>
            Create a profile
          </Link>
          <Link to="/safety" className={`${quietBtn} w-full sm:w-auto`}>
            Read the safety rules
          </Link>
        </div>
      </section>
    </PublicFrame>
  );
}
