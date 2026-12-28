import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import * as Dialog from "@radix-ui/react-dialog";
import { useEffect, useState } from "react";
import { toast } from "sonner";
import { PageTitle, Portrait, fieldClass, primaryBtn, quietBtn } from "@/components/alma/chrome";
import { reportReasons } from "@/lib/alma/catalog";
import { hasPlus, hasPremium, useAlma } from "@/lib/alma/store";
import { roomOn } from "@/lib/alma/room";

export const Route = createFileRoute("/campus/people/$id")({ component: PersonPage });

function PersonPage() {
  const { id } = Route.useParams();
  const navigate = useNavigate();
  const person = useAlma((state) => state.people.find((item) => item.id === id));
  const saved = useAlma((state) => state.saved.includes(id));
  const toggleSaved = useAlma((state) => state.toggleSaved);
  const like = useAlma((state) => state.like);
  const block = useAlma((state) => state.block);
  const report = useAlma((state) => state.report);
  const talk = useAlma((state) => state.canTalk);
  const admirer = useAlma((state) => state.admirers.includes(id));
  const plus = useAlma((state) => hasPlus(state.accounts.find((item) => item.personId === state.sessionId)));
  const premium = useAlma((state) => hasPremium(state.accounts.find((item) => item.personId === state.sessionId)));
  const supers = useAlma((state) => state.supers);
  const noteVisit = useAlma((state) => state.noteVisit);
  const [reason, setReason] = useState<string>(reportReasons[0]);
  const [note, setNote] = useState("");
  const [open, setOpen] = useState(false);

  useEffect(() => {
    noteVisit(id);
  }, [id, noteVisit]);

  if (!person) {
    return (
      <div>
        <h1 className="text-4xl">Profile unavailable</h1>
        <p className="mt-2 text-muted">That student is not in this campus room.</p>
      </div>
    );
  }

  return (
    <article className="max-w-2xl">
      <PageTitle kicker={person.university} title={`${person.name}, ${person.age}`} text={`${person.course} · ${person.year} · ${person.lookingFor}`} />
      <Portrait person={person} className="mb-6 h-56 w-full max-w-sm rounded-card text-5xl" />
      <p>{person.about || "No story yet."}</p>
      <p className="mt-4 text-sm font-semibold text-clay">{person.passions.join(" · ") || "No interests listed"}</p>
      <h2 className="mt-6 text-2xl">{person.prompt}</h2>
      <p className="mt-2">{person.answer || "No answer yet."}</p>
      {admirer && plus ? (
        <p className="mt-4 rounded-2xl border border-clay bg-paper px-4 py-3 text-sm">
          They already want to connect. Saying yes opens a conversation.
        </p>
      ) : null}
      {supers.includes(person.id) && plus ? (
        <p className="mt-4 rounded-2xl border border-clay bg-paper px-4 py-3 text-sm">They sent a priority introduction. It still needs a yes from you.</p>
      ) : null}
      <p className="mt-4 text-sm text-muted">
        {premium ? "Quiet browse is on. This visit is not added to their views." : "This visit can show up in their views."}
      </p>
      <div className="mt-6 flex flex-col gap-3 sm:flex-row sm:flex-wrap">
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
                      ? "You can message each other."
                      : "Interest saved. Messaging opens if they say yes too.",
              );
              if (result.match) navigate({ to: "/campus/messages", search: { with: person.id } });
            })();
          }}
        >
          Connect
        </button>
        <button type="button" className={quietBtn} onClick={() => toggleSaved(person.id)}>
          {saved ? "Remove from saved" : "Save for later"}
        </button>
        {talk(person.id) ? (
          <Link to="/campus/messages" search={{ with: person.id }} className={quietBtn}>
            Message
          </Link>
        ) : null}
        <button
          type="button"
          className={quietBtn}
          onClick={() => {
            block(person.id);
            toast("Blocked. They will leave your lists.");
            navigate({ to: "/campus/discover" });
          }}
        >
          Block
        </button>
        <button type="button" className={quietBtn} onClick={() => setOpen(true)}>
          Report
        </button>
      </div>
      <Dialog.Root open={open} onOpenChange={setOpen}>
        <Dialog.Portal>
          <Dialog.Overlay className="fixed inset-0 z-30 bg-ink/40" />
          <Dialog.Content className="fixed top-1/2 left-1/2 z-40 grid max-h-[min(100%-2rem,40rem)] w-[min(100%-2rem,28rem)] -translate-x-1/2 -translate-y-1/2 gap-4 overflow-y-auto rounded-card border border-field bg-surface p-6 text-ink">
            <Dialog.Title className="font-display text-2xl">Report {person.name}</Dialog.Title>
            <Dialog.Description className="text-sm text-muted">
              {roomOn()
                ? "A report is stored with a copy of the chat, and this profile is blocked."
                : "Reports stay on this device until the trust desk is connected. A report also blocks the profile and keeps a copy of the chat on Safety."}
            </Dialog.Description>
            <label className="grid gap-2 text-sm font-semibold" htmlFor="report-reason">
              Reason
              <select id="report-reason" className={fieldClass} value={reason} onChange={(event) => setReason(event.target.value)}>
                {reportReasons.map((item) => (
                  <option key={item}>{item}</option>
                ))}
              </select>
            </label>
            <label className="grid gap-2 text-sm font-semibold" htmlFor="report-note">
              What happened
              <textarea id="report-note" className={`${fieldClass} min-h-24 py-3`} value={note} onChange={(event) => setNote(event.target.value)} />
            </label>
            <div className="flex gap-3">
              <button
                type="button"
                className={primaryBtn}
                onClick={() => {
                  report(person.id, reason, note);
                  setOpen(false);
                  toast("Report saved. A copy of the chat is on Safety, and the profile is blocked.");
                  navigate({ to: "/campus/discover" });
                }}
              >
                Submit report
              </button>
              <Dialog.Close className={quietBtn}>Cancel</Dialog.Close>
            </div>
          </Dialog.Content>
        </Dialog.Portal>
      </Dialog.Root>
    </article>
  );
}
