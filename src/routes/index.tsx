import { createFileRoute, Link } from "@tanstack/react-router";
import { Compass, MessageCircle, Shield } from "lucide-react";
import { primaryBtn, PublicFrame, quietBtn } from "@/components/alma/chrome";
import { universities } from "@/lib/alma/catalog";
import { afterHydration, useAlma } from "@/lib/alma/store";
import { useNavigate } from "@tanstack/react-router";

export const Route = createFileRoute("/")({ component: Home });

function Home() {
  const preview = useAlma((state) => state.preview);
  const navigate = useNavigate();
  return (
    <PublicFrame>
      <section className="mx-auto grid max-w-6xl gap-10 px-4 py-8 sm:px-6 lg:grid-cols-[1.1fr_0.9fr] lg:items-end lg:py-16">
        <div>
          <p className="text-sm font-semibold uppercase tracking-wide text-clay">Ghana campus rooms</p>
          <h1 className="mt-3 max-w-xl text-5xl sm:text-6xl">Meet the students who already share your week.</h1>
          <p className="mt-5 max-w-xl text-lg text-muted">
            Alma Mingle is a quieter way to find classmates — for friendship, for dating, or for both. Built for people 18 and older, with block and report on every profile.
          </p>
          <div className="mt-8 flex flex-col gap-3 sm:flex-row">
            <Link to="/join" className={`${primaryBtn} w-full sm:w-auto`}>
              Create a profile
            </Link>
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
              Open the preview campus
            </button>
          </div>
          <p className="mt-4 text-sm text-muted">
            Preview account <span className="font-semibold text-ink">ama</span> / <span className="font-semibold text-ink">Campus-2026</span>. Stays on this device until the live API is connected.
          </p>
        </div>
        <aside className="rounded-card border border-line bg-surface p-6" aria-label="Tonight on campus">
          <p className="font-display text-2xl">Tonight, somewhere on campus</p>
          <ul className="mt-5 grid gap-4">
            {[
              ["Efua, Cape Coast", "Choir loft after the tide turns."],
              ["Yaw, Ashesi", "Learning to light a portrait kindly."],
              ["Kofi, KsTU", "Fixing what other people have given up on."],
            ].map(([name, line]) => (
              <li key={name} className="border-t border-line pt-4 first:border-0 first:pt-0">
                <p className="font-semibold">{name}</p>
                <p className="text-muted">{line}</p>
              </li>
            ))}
          </ul>
        </aside>
      </section>
      <section className="border-y border-line bg-surface" aria-labelledby="how">
        <div className="mx-auto grid max-w-6xl gap-6 px-4 py-12 sm:px-6 md:grid-cols-3">
          <h2 id="how" className="sr-only">
            How Alma Mingle works
          </h2>
          {[
            [Compass, "Discover with a reason", "Cards show campus, course, and a prompt — not a score."],
            [MessageCircle, "Talk when it is mutual", "A conversation opens only after both people say yes."],
            [Shield, "Leave as easily as you arrived", "Block, report, and delete are always in reach."],
          ].map(([Icon, title, text]) => (
            <article key={String(title)} className="rounded-card border border-line bg-paper p-5">
              <Icon className="size-6 text-clay" aria-hidden />
              <h3 className="mt-4 text-2xl">{String(title)}</h3>
              <p className="mt-2 text-muted">{String(text)}</p>
            </article>
          ))}
        </div>
      </section>
      <section className="border-b border-line" aria-labelledby="plans">
        <div className="mx-auto grid max-w-6xl gap-4 px-4 py-12 sm:px-6 lg:grid-cols-3">
          <h2 id="plans" className="sr-only">
            Alma Plus and Alma Premium
          </h2>
          {[
            ["Free", "GHS 0", "Discover, 20 introductions a day, and messages only when both people say yes."],
            ["Alma Plus", "GHS 29 / month", "See who is interested, rewind once, join cyber and software circles, and host one plan a month."],
            ["Alma Premium", "GHS 59 / month", "200 introductions, five rewinds, who saved you, a stronger hello, quiet visits, and a circle you start."],
          ].map(([name, price, text]) => (
            <article key={name} className="rounded-card border border-line bg-surface p-5">
              <h3 className="text-2xl">{name}</h3>
              <p className="mt-1 text-sm font-semibold text-clay">{price}</p>
              <p className="mt-3 text-muted">{text}</p>
            </article>
          ))}
        </div>
      </section>
      <section className="mx-auto max-w-6xl px-4 py-12 sm:px-6" aria-labelledby="schools">
        <h2 id="schools" className="text-3xl">
          Campuses in the first room
        </h2>
        <ul className="mt-6 flex flex-wrap gap-2">
          {universities.map((school) => (
            <li key={school} className="rounded-full border border-line bg-surface px-4 py-2 text-sm">
              {school}
            </li>
          ))}
        </ul>
      </section>
    </PublicFrame>
  );
}
