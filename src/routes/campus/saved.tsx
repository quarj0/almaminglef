import { createFileRoute, Link } from "@tanstack/react-router";
import { useMemo } from "react";
import { PageTitle, Portrait, quietBtn } from "@/components/alma/chrome";
import { useAlma } from "@/lib/alma/store";

export const Route = createFileRoute("/campus/saved")({ component: Saved });

function Saved() {
  const ids = useAlma((state) => state.saved);
  const people = useAlma((state) => state.people);
  const blocked = useAlma((state) => state.blocked);
  const toggle = useAlma((state) => state.toggleSaved);
  const list = useMemo(
    () => people.filter((person) => ids.includes(person.id) && !blocked.includes(person.id)),
    [people, ids, blocked],
  );
  return (
    <div>
      <PageTitle kicker="Saved" title="People you want to remember." text="A shortlist is private. It does not notify them." />
      {list.length === 0 ? (
        <p className="text-muted">No one saved yet. Discover is the place to start.</p>
      ) : (
        <ul className="grid gap-4 sm:grid-cols-2">
          {list.map((person) => (
            <li key={person.id} className="rounded-card border border-line bg-surface p-4">
              <div className="flex items-center gap-3">
                <Portrait person={person} className="size-14 rounded-full text-lg" />
                <div>
                  <h2 className="text-2xl">{person.name}</h2>
                  <p className="text-sm text-muted">{person.university}</p>
                </div>
              </div>
              <div className="mt-4 flex gap-2">
                <Link to="/campus/people/$id" params={{ id: person.id }} className={quietBtn}>
                  Profile
                </Link>
                <button type="button" className={quietBtn} onClick={() => toggle(person.id)}>
                  Remove
                </button>
              </div>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
