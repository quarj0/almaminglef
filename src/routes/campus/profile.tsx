import { createFileRoute } from "@tanstack/react-router";
import { useState } from "react";
import { toast } from "sonner";
import { Field, fieldClass, PageTitle, Portrait, primaryBtn } from "@/components/alma/chrome";
import { lookingFor, passions, prompts } from "@/lib/alma/catalog";
import { fitPhoto } from "@/lib/alma/photo";
import { useAlma } from "@/lib/alma/store";
import type { Intent } from "@/lib/alma/types";

export const Route = createFileRoute("/campus/profile")({ component: OwnProfile });

function OwnProfile() {
  const me = useAlma((state) => state.people.find((person) => person.id === state.sessionId));
  const updateMe = useAlma((state) => state.updateMe);
  const [about, setAbout] = useState(me?.about ?? "");
  const [answer, setAnswer] = useState(me?.answer ?? "");
  const [prompt, setPrompt] = useState(me?.prompt ?? prompts[0]);
  const [course, setCourse] = useState(me?.course ?? "");
  const [year, setYear] = useState(me?.year ?? "");
  const [intent, setIntent] = useState<Intent>(me?.lookingFor ?? "All");
  const [chosen, setChosen] = useState<string[]>(me?.passions ?? []);
  if (!me) return null;

  return (
    <form
      className="grid max-w-2xl gap-5"
      onSubmit={(event) => {
        event.preventDefault();
        void (async () => {
          const result = await updateMe({ about, answer, prompt, course, year, lookingFor: intent, passions: chosen });
          if (!result.ok) toast.error(result.error);
          else toast.success("Profile saved.");
        })();
      }}
    >
      <PageTitle kicker="Profile" title={me.name} text="This is what other students read before they decide to connect." />
      <div className="flex items-center gap-4">
        <Portrait person={me} className="size-20 rounded-full text-2xl" />
        <label htmlFor="photo" className="text-sm font-semibold">
          Profile photo
          <input
            id="photo"
            className="mt-2 block w-full text-sm file:mr-3 file:min-h-11 file:rounded-full file:border-0 file:bg-ink file:px-4 file:font-semibold file:text-paper"
            type="file"
            accept="image/*"
            onChange={(event) => {
              const file = event.target.files?.[0];
              event.target.value = "";
              if (!file) return;
              void (async () => {
                try {
                  const photo = await fitPhoto(file);
                  const result = await updateMe({ photo });
                  if (!result.ok) toast.error(result.error);
                } catch (error) {
                  toast.error(error instanceof Error ? error.message : "Could not use that photo.");
                }
              })();
            }}
          />
        </label>
      </div>
      <Field id="course" label="Course">
        <input className={fieldClass} value={course} onChange={(event) => setCourse(event.target.value)} />
      </Field>
      <Field id="year" label="Year">
        <input className={fieldClass} value={year} onChange={(event) => setYear(event.target.value)} />
      </Field>
      <Field id="about" label="About you">
        <textarea className={`${fieldClass} min-h-32 py-3`} value={about} onChange={(event) => setAbout(event.target.value)} />
      </Field>
      <Field id="prompt" label="Prompt">
        <select className={fieldClass} value={prompt} onChange={(event) => setPrompt(event.target.value)}>
          {prompts.map((item) => (
            <option key={item}>{item}</option>
          ))}
        </select>
      </Field>
      <Field id="answer" label="Your answer">
        <textarea className={`${fieldClass} min-h-24 py-3`} value={answer} onChange={(event) => setAnswer(event.target.value)} />
      </Field>
      <fieldset>
        <legend className="text-sm font-semibold">You are here for</legend>
        <div className="mt-2 flex flex-wrap gap-2">
          {lookingFor.map((item) => (
            <label key={item} className="inline-flex min-h-11 items-center gap-2 rounded-full border border-field bg-surface px-4">
              <input type="radio" name="intent" checked={intent === item} onChange={() => setIntent(item)} />
              {item}
            </label>
          ))}
        </div>
      </fieldset>
      <fieldset>
        <legend className="text-sm font-semibold">Interests</legend>
        <div className="mt-2 flex flex-wrap gap-2">
          {passions.map((item) => {
            const on = chosen.includes(item);
            return (
              <label key={item} className={`inline-flex min-h-11 cursor-pointer items-center rounded-full border px-4 focus-within:outline focus-within:outline-2 focus-within:outline-offset-3 focus-within:outline-clay ${on ? "border-clay bg-clay text-paper" : "border-field bg-surface"}`}>
                <input
                  type="checkbox"
                  className="sr-only"
                  checked={on}
                  onChange={() => setChosen((current) => (on ? current.filter((value) => value !== item) : [...current, item]))}
                />
                {item}
              </label>
            );
          })}
        </div>
      </fieldset>
      <button className={primaryBtn} type="submit">
        Save profile
      </button>
    </form>
  );
}
