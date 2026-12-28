import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { toast } from "sonner";
import { Field, fieldClass, primaryBtn, PublicFrame } from "@/components/alma/chrome";
import { genders, lookingFor, universities, years } from "@/lib/alma/catalog";
import { needsOnboarding, openRoom, useAlma } from "@/lib/alma/store";
import type { Gender, Intent } from "@/lib/alma/types";

export const Route = createFileRoute("/onboard")({ component: Onboard });

function Onboard() {
  const navigate = useNavigate();
  const hydrated = useAlma((state) => state.hydrated);
  const sessionId = useAlma((state) => state.sessionId);
  const account = useAlma((state) => state.accounts.find((item) => item.personId === state.sessionId));
  const me = useAlma((state) => state.people.find((person) => person.id === state.sessionId));
  const completeOnboard = useAlma((state) => state.completeOnboard);
  const [error, setError] = useState("");
  const [university, setUniversity] = useState("");
  const [course, setCourse] = useState("");
  const [year, setYear] = useState<(typeof years)[number]>("Year 1");
  const [dob, setDob] = useState("");
  const [gender, setGender] = useState<Gender | "">("");
  const [intent, setIntent] = useState<Intent | "">("");

  useEffect(() => {
    let cancel = false;
    const start = () => {
      if (!cancel) void openRoom();
    };
    if (useAlma.persist.hasHydrated()) start();
    return useAlma.persist.onFinishHydration(start);
  }, []);

  useEffect(() => {
    if (!hydrated) return;
    if (!sessionId) {
      navigate({ to: "/sign-in" });
      return;
    }
    if (!needsOnboarding(account)) navigate({ to: "/campus" });
  }, [hydrated, sessionId, account, navigate]);

  if (!hydrated || !me || needsOnboarding(account) === false) {
    return (
      <PublicFrame>
        <p className="px-6 py-16 text-center" role="status">
          Opening your campus…
        </p>
      </PublicFrame>
    );
  }

  return (
    <PublicFrame>
      <form
        className="mx-auto grid max-w-xl gap-6 px-4 py-8 sm:px-6"
        onSubmit={(event) => {
          event.preventDefault();
          if (!gender) {
            setError("Choose how you want to be described.");
            return;
          }
          if (!intent) {
            setError("Say what you are here for.");
            return;
          }
          void (async () => {
            const result = await completeOnboard({ university, course, year, dob, gender, lookingFor: intent });
            if (!result.ok) {
              setError(result.error);
              return;
            }
            toast.success("Campus profile ready.");
            navigate({ to: "/campus" });
          })();
        }}
      >
        <div>
          <p className="text-sm font-semibold uppercase tracking-wide text-clay">Almost in, {me.name.split(" ")[0]}</p>
          <h1 className="mt-2 text-5xl">Set up your campus</h1>
          <p className="mt-3 text-muted">
            Classmates read this before they connect. You can edit the story later from your profile.
          </p>
        </div>
        {error ? (
          <p className="rounded-2xl bg-surface px-4 py-3 text-sm font-semibold text-danger" role="alert">
            {error}
          </p>
        ) : null}
        <fieldset className="grid gap-5 border-0 p-0">
          <legend className="text-2xl">Where you study</legend>
          <Field id="university" label="University">
            <select className={fieldClass} required value={university} onChange={(event) => setUniversity(event.target.value)}>
              <option value="">Choose your campus</option>
              {universities.map((school) => (
                <option key={school}>{school}</option>
              ))}
            </select>
          </Field>
          <Field id="course" label="Course">
            <input className={fieldClass} required value={course} onChange={(event) => setCourse(event.target.value)} />
          </Field>
          <Field id="year" label="Year">
            <select className={fieldClass} value={year} onChange={(event) => setYear(event.target.value as (typeof years)[number])}>
              {years.map((item) => (
                <option key={item}>{item}</option>
              ))}
            </select>
          </Field>
        </fieldset>
        <fieldset className="grid gap-5 border-0 p-0">
          <legend className="text-2xl">Who you are</legend>
          <Field id="dob" label="Date of birth" hint="You must be 18 or older. Only your age is shown.">
            <input className={fieldClass} type="date" autoComplete="bday" required value={dob} onChange={(event) => setDob(event.target.value)} />
          </Field>
          <div className="grid gap-2">
            <p className="text-sm font-semibold">Gender</p>
            <div className="flex flex-wrap gap-2">
              {genders.map((item) => (
                <label key={item} className="inline-flex min-h-11 items-center gap-2 rounded-full border border-field bg-surface px-4">
                  <input type="radio" name="gender" checked={gender === item} onChange={() => setGender(item)} />
                  {item}
                </label>
              ))}
            </div>
          </div>
        </fieldset>
        <fieldset className="grid gap-2 border-0 p-0">
          <legend className="text-2xl">You are here for</legend>
          <div className="flex flex-wrap gap-2">
            {lookingFor.map((item) => (
              <label key={item} className="inline-flex min-h-11 items-center gap-2 rounded-full border border-field bg-surface px-4">
                <input type="radio" name="intent" checked={intent === item} onChange={() => setIntent(item)} />
                {item}
              </label>
            ))}
          </div>
        </fieldset>
        <button type="submit" className={primaryBtn}>
          Enter campus
        </button>
      </form>
    </PublicFrame>
  );
}
