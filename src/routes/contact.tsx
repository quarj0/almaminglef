import { createFileRoute, Link } from "@tanstack/react-router";
import { useState } from "react";
import { Field, fieldClass, primaryBtn, PublicFrame } from "@/components/alma/chrome";

export const Route = createFileRoute("/contact")({ component: ContactPage });

const topics = ["Account", "Safety", "A paid plan", "A bug", "Something else"] as const;

function ContactPage() {
  const [sent, setSent] = useState(false);
  const [form, setForm] = useState({ name: "", email: "", campus: "", topic: "Account" as (typeof topics)[number], message: "" });

  return (
    <PublicFrame>
      <article className="mx-auto grid max-w-3xl gap-8 px-4 py-10 sm:px-6 lg:grid-cols-[1fr_16rem]">
        <div>
          <p className="text-sm font-semibold uppercase tracking-wide text-clay">Help</p>
          <h1 className="mt-2 text-4xl">Contact</h1>
          <p className="mt-3 text-muted">
            Tell us what broke or what you need. This preview keeps the note on this device and does not send email yet. For a reply before the live desk is connected, write to the address beside the form.
          </p>
          {sent ? (
            <p className="mt-6 rounded-card border border-line bg-surface p-5" role="status">
              Saved on this device. Mail is not sent from the preview. Write to support@almamingle.app and include the same details if you need a person to reply.
            </p>
          ) : (
            <form
              className="mt-6 grid gap-4"
              onSubmit={(event) => {
                event.preventDefault();
                const note = { ...form, at: new Date().toISOString() };
                try {
                  const current = JSON.parse(localStorage.getItem("alma-contact-notes") || "[]") as unknown[];
                  localStorage.setItem("alma-contact-notes", JSON.stringify([note, ...current].slice(0, 20)));
                } catch {
                  /* the confirmation still tells them to use email */
                }
                setSent(true);
              }}
            >
              <Field id="contact-name" label="Name">
                <input className={fieldClass} required autoComplete="name" value={form.name} onChange={(event) => setForm({ ...form, name: event.target.value })} />
              </Field>
              <Field id="contact-email" label="Email">
                <input className={fieldClass} type="email" required autoComplete="email" value={form.email} onChange={(event) => setForm({ ...form, email: event.target.value })} />
              </Field>
              <Field id="contact-campus" label="Campus">
                <input className={fieldClass} required value={form.campus} onChange={(event) => setForm({ ...form, campus: event.target.value })} />
              </Field>
              <Field id="contact-topic" label="Topic">
                <select className={fieldClass} value={form.topic} onChange={(event) => setForm({ ...form, topic: event.target.value as (typeof topics)[number] })}>
                  {topics.map((topic) => (
                    <option key={topic}>{topic}</option>
                  ))}
                </select>
              </Field>
              <Field id="contact-message" label="What happened" hint="Include the page you were on.">
                <textarea className={`${fieldClass} min-h-32 py-3`} required minLength={12} value={form.message} onChange={(event) => setForm({ ...form, message: event.target.value })} />
              </Field>
              <button type="submit" className={primaryBtn}>
                Save note
              </button>
            </form>
          )}
        </div>
        <aside className="h-fit rounded-card border border-line bg-surface p-5">
          <h2 className="text-2xl">Write directly</h2>
          <ul className="mt-3 grid gap-3 text-sm">
            <li>
              <p className="font-semibold">Account and bugs</p>
              <a className="underline" href="mailto:support@almamingle.app">support@almamingle.app</a>
            </li>
            <li>
              <p className="font-semibold">Safety</p>
              <a className="underline" href="mailto:safety@almamingle.app">safety@almamingle.app</a>
            </li>
            <li>
              <p className="font-semibold">Privacy</p>
              <a className="underline" href="mailto:privacy@almamingle.app">privacy@almamingle.app</a>
            </li>
          </ul>
          <p className="mt-4 text-sm text-muted">
            Look through <Link to="/support" className="font-semibold text-ink underline">Support</Link> first if the problem is sign-in, a closed chat, or a plan.
          </p>
        </aside>
      </article>
    </PublicFrame>
  );
}
