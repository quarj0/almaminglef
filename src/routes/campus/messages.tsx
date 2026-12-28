import { createFileRoute } from "@tanstack/react-router";
import { useMemo, useState } from "react";
import { Portrait } from "@/components/alma/chrome";
import { useAlma } from "@/lib/alma/store";

export const Route = createFileRoute("/campus/messages")({
  validateSearch: (search: Record<string, unknown>) => ({
    with: typeof search.with === "string" ? search.with : "",
  }),
  component: Messages,
});

function Messages() {
  const search = Route.useSearch();
  const navigate = Route.useNavigate();
  const messages = useAlma((state) => state.messages);
  const people = useAlma((state) => state.people);
  const likes = useAlma((state) => state.likes);
  const blocked = useAlma((state) => state.blocked);
  const meId = useAlma((state) => state.sessionId);
  const send = useAlma((state) => state.send);
  const canTalk = useAlma((state) => state.canTalk);
  const inbox = useMemo(() => {
    const ids = new Set<string>([...likes, ...messages.map((message) => message.withId)]);
    return [...ids]
      .map((personId) => {
        const person = people.find((item) => item.id === personId);
        if (!person || !canTalk(person.id)) return null;
        const last = messages.filter((message) => message.withId === personId).sort((a, b) => a.at.localeCompare(b.at)).at(-1);
        return { person, last };
      })
      .filter((item): item is NonNullable<typeof item> => Boolean(item))
      .sort((a, b) => (b.last?.at ?? "").localeCompare(a.last?.at ?? ""));
  }, [likes, messages, people, canTalk]);
  const thread = useMemo(
    () => messages.filter((message) => message.withId === search.with).sort((a, b) => a.at.localeCompare(b.at)),
    [messages, search.with],
  );
  const person = people.find((item) => item.id === search.with);
  const [draft, setDraft] = useState("");
  const active = Boolean(person);
  const closed = Boolean(person && blocked.includes(person.id));
  const openChat = Boolean(person && canTalk(person.id));

  return (
    <div>
      <h1 className={active ? "sr-only lg:mb-4 lg:not-sr-only lg:block lg:text-4xl" : "mb-4 text-4xl"}>Messages</h1>
      <div className="grid gap-4 lg:grid-cols-[18rem_1fr]">
      <section className={active ? "hidden lg:block" : ""} aria-label="Conversations">
        {inbox.length === 0 ? (
          <p className="text-muted">A conversation opens after you both choose to connect.</p>
        ) : (
          <ul className="grid gap-2">
            {inbox.map(({ person: mate, last }) => (
              <li key={mate.id}>
                <button
                  type="button"
                  className="flex min-h-16 w-full items-center gap-3 rounded-2xl border border-field bg-surface px-3 text-left"
                  aria-current={mate.id === search.with ? "true" : undefined}
                  onClick={() => navigate({ search: { with: mate.id } })}
                >
                  <Portrait person={mate} className="size-11 shrink-0 rounded-full" />
                  <span>
                    <span className="block font-semibold">{mate.name}</span>
                    <span className="line-clamp-1 text-sm text-muted">{last?.body ?? "Say hello"}</span>
                  </span>
                </button>
              </li>
            ))}
          </ul>
        )}
      </section>
      <section className={!active ? "hidden lg:grid" : "grid"} aria-label="Conversation">
        {!person ? (
          <p className="hidden text-muted lg:block">Choose a conversation.</p>
        ) : closed || !openChat ? (
          <div className="rounded-card border border-field bg-surface p-6">
            <h2 className="text-2xl">{person.name}</h2>
            <p className="mt-2 text-muted">
              {closed
                ? "This profile is blocked, so the conversation stays closed."
                : "Messaging opens when you both choose to connect."}
            </p>
            <button type="button" className="mt-4 text-sm font-semibold underline lg:hidden" onClick={() => navigate({ search: { with: "" } })}>
              All messages
            </button>
          </div>
        ) : (
          <div className="grid min-h-[60vh] grid-rows-[auto_1fr_auto] rounded-card border border-field bg-surface">
            <header className="flex items-center gap-3 border-b border-line px-4 py-3">
              <button type="button" className="min-h-11 text-sm font-semibold underline lg:hidden" onClick={() => navigate({ search: { with: "" } })}>
                All messages
              </button>
              <Portrait person={person} className="size-10 rounded-full" />
              <div>
                <h2 className="text-xl">{person.name}</h2>
                <p className="text-sm text-muted">{person.course}</p>
              </div>
            </header>
            <div className="grid content-end gap-3 overflow-y-auto p-4" role="log" aria-live="polite" aria-relevant="additions">
              {thread.length === 0 ? (
                <p className="text-sm text-muted">Start with one true thing. You do not owe a photo or a meeting.</p>
              ) : (
                thread.map((message) => (
                  <p
                    key={message.id}
                    className={`max-w-[80%] rounded-2xl px-4 py-2 ${message.fromId === meId ? "justify-self-end bg-clay text-paper" : "bg-paper text-ink"}`}
                  >
                    {message.body}
                  </p>
                ))
              )}
            </div>
            <form
              className="flex gap-2 border-t border-line p-3"
              onSubmit={(event) => {
                event.preventDefault();
                if (!draft.trim()) return;
                send(person.id, draft);
                setDraft("");
              }}
            >
              <label className="sr-only" htmlFor="composer">
                Message {person.name}
              </label>
              <textarea
                id="composer"
                className="min-h-11 flex-1 resize-none rounded-2xl border border-field bg-paper px-3 py-2 text-base"
                rows={2}
                value={draft}
                onChange={(event) => setDraft(event.target.value)}
                onKeyDown={(event) => {
                  if (event.key === "Enter" && !event.shiftKey) {
                    event.preventDefault();
                    if (!draft.trim()) return;
                    send(person.id, draft);
                    setDraft("");
                  }
                }}
              />
              <button type="submit" className="min-h-11 self-end rounded-full bg-clay px-4 font-semibold text-paper">
                Send
              </button>
            </form>
          </div>
        )}
      </section>
      </div>
    </div>
  );
}
