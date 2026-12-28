import { createFileRoute } from "@tanstack/react-router";
import { ImagePlus, Mic, MoreHorizontal, SendHorizontal, X } from "lucide-react";
import { useEffect, useMemo, useRef, useState } from "react";
import { toast } from "sonner";
import { fieldClass, Portrait, primaryBtn, quietBtn } from "@/components/alma/chrome";
import { reportReasons } from "@/lib/alma/catalog";
import { useAlma } from "@/lib/alma/store";

export const Route = createFileRoute("/campus/messages")({
  validateSearch: (search: Record<string, unknown>) => ({
    with: typeof search.with === "string" ? search.with : "",
  }),
  component: Messages,
});

function readFile(file: File) {
  return new Promise<string>((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(String(reader.result));
    reader.onerror = () => reject(new Error("Could not read that file."));
    reader.readAsDataURL(file);
  });
}

function Messages() {
  const search = Route.useSearch();
  const navigate = Route.useNavigate();
  const messages = useAlma((state) => state.messages);
  const people = useAlma((state) => state.people);
  const likes = useAlma((state) => state.likes);
  const blocked = useAlma((state) => state.blocked);
  const muted = useAlma((state) => state.muted);
  const archived = useAlma((state) => state.archived);
  const meId = useAlma((state) => state.sessionId);
  const send = useAlma((state) => state.send);
  const sendMedia = useAlma((state) => state.sendMedia);
  const canTalk = useAlma((state) => state.canTalk);
  const block = useAlma((state) => state.block);
  const report = useAlma((state) => state.report);
  const toggleMute = useAlma((state) => state.toggleMute);
  const toggleArchive = useAlma((state) => state.toggleArchive);
  const [showArchived, setShowArchived] = useState(false);
  const inbox = useMemo(() => {
    const ids = new Set<string>([...likes, ...messages.map((message) => message.withId)]);
    return [...ids]
      .map((personId) => {
        const person = people.find((item) => item.id === personId);
        if (!person || !canTalk(person.id)) return null;
        const filed = archived.includes(person.id);
        if (filed !== showArchived) return null;
        const last = messages.filter((message) => message.withId === personId).sort((a, b) => a.at.localeCompare(b.at)).at(-1);
        return { person, last, muted: muted.includes(person.id) };
      })
      .filter((item): item is NonNullable<typeof item> => Boolean(item))
      .sort((a, b) => (b.last?.at ?? "").localeCompare(a.last?.at ?? ""));
  }, [likes, messages, people, canTalk, archived, muted, showArchived]);
  const thread = useMemo(
    () => messages.filter((message) => message.withId === search.with).sort((a, b) => a.at.localeCompare(b.at)),
    [messages, search.with],
  );
  const person = people.find((item) => item.id === search.with);
  const [draft, setDraft] = useState("");
  const [photo, setPhoto] = useState("");
  const [menu, setMenu] = useState(false);
  const [reporting, setReporting] = useState(false);
  const [reason, setReason] = useState<string>(reportReasons[0]);
  const [note, setNote] = useState("");
  const [openPhotos, setOpenPhotos] = useState<string[]>([]);
  const [recording, setRecording] = useState(false);
  const [seconds, setSeconds] = useState(0);
  const recorder = useRef<MediaRecorder | null>(null);
  const chunks = useRef<Blob[]>([]);
  const elapsed = useRef(0);
  const log = useRef<HTMLDivElement>(null);
  const active = Boolean(person);
  const closed = Boolean(person && blocked.includes(person.id));
  const openChat = Boolean(person && canTalk(person.id));
  const isMuted = Boolean(person && muted.includes(person.id));
  const isArchived = Boolean(person && archived.includes(person.id));

  useEffect(() => {
    log.current?.scrollTo({ top: log.current.scrollHeight });
  }, [thread.length, search.with]);

  useEffect(() => {
    if (!recording) return;
    const timer = window.setInterval(() => {
      elapsed.current += 1;
      setSeconds(elapsed.current);
      if (elapsed.current >= 60) recorder.current?.stop();
    }, 1000);
    return () => window.clearInterval(timer);
  }, [recording]);

  function sendDraft() {
    if (!person) return;
    void (async () => {
      if (photo) {
        const result = await sendMedia(person.id, { kind: "image", media: photo, body: draft.trim() || "Photo" });
        if (!result.ok) {
          toast(result.error);
          return;
        }
        setPhoto("");
        setDraft("");
        return;
      }
      if (!draft.trim()) return;
      const result = await send(person.id, draft);
      if (!result.ok) {
        toast(result.error);
        return;
      }
      setDraft("");
    })();
  }

  async function onImage(file: File | undefined) {
    if (!file) return;
    if (!file.type.startsWith("image/")) {
      toast("Choose a photo.");
      return;
    }
    if (file.size > 2_000_000) {
      toast("Use a photo under 2 MB.");
      return;
    }
    setPhoto(await readFile(file));
  }

  async function toggleRecord() {
    if (!person) return;
    if (recording) {
      recorder.current?.stop();
      return;
    }
    if (!navigator.mediaDevices?.getUserMedia) {
      toast("This browser cannot record audio.");
      return;
    }
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      const rec = new MediaRecorder(stream);
      chunks.current = [];
      elapsed.current = 0;
      setSeconds(0);
      rec.ondataavailable = (event) => {
        if (event.data.size) chunks.current.push(event.data);
      };
      rec.onstop = () => {
        stream.getTracks().forEach((track) => track.stop());
        const blob = new Blob(chunks.current, { type: rec.mimeType || "audio/webm" });
        const reader = new FileReader();
        reader.onload = () => {
          void (async () => {
            const result = await sendMedia(person.id, {
              kind: "audio",
              media: String(reader.result),
              durationMs: elapsed.current * 1000,
              body: "Voice note",
            });
            if (!result.ok) toast(result.error);
          })();
        };
        reader.readAsDataURL(blob);
        setRecording(false);
      };
      rec.start();
      recorder.current = rec;
      setRecording(true);
    } catch {
      toast("Allow the microphone to send a voice note.");
    }
  }

  function cancelRecord() {
    const rec = recorder.current;
    if (!rec) return;
    rec.onstop = () => {
      rec.stream.getTracks().forEach((track) => track.stop());
      setRecording(false);
    };
    rec.stop();
  }

  return (
    <div className="flex h-full min-h-0 flex-1 flex-col">
      <div className="mb-3 flex items-center justify-between gap-3">
        <h1 className={active ? "sr-only lg:not-sr-only lg:text-4xl" : "text-4xl"}>Messages</h1>
        <button type="button" className={showArchived ? primaryBtn : quietBtn} aria-pressed={showArchived} onClick={() => setShowArchived((value) => !value)}>
          {showArchived ? "Active chats" : "Archived"}
        </button>
      </div>
      <div className="grid min-h-0 flex-1 gap-4 lg:grid-cols-[18rem_1fr]">
        <section className={active ? "hidden lg:block lg:overflow-y-auto" : "overflow-y-auto"} aria-label="Conversations">
          {inbox.length === 0 ? (
            <p className="text-muted">{showArchived ? "No archived chats." : "A conversation opens after you both choose to connect."}</p>
          ) : (
            <ul className="grid gap-2">
              {inbox.map(({ person: mate, last, muted: quiet }) => (
                <li key={mate.id}>
                  <button
                    type="button"
                    className="flex min-h-16 w-full items-center gap-3 rounded-2xl border border-field bg-surface px-3 text-left"
                    aria-current={mate.id === search.with ? "true" : undefined}
                    onClick={() => navigate({ search: { with: mate.id } })}
                  >
                    <Portrait person={mate} className="size-11 shrink-0 rounded-full" />
                    <span className="min-w-0">
                      <span className="flex items-center gap-2">
                        <span className="block font-semibold">{mate.name}</span>
                        {quiet ? <span className="text-xs font-semibold uppercase text-muted">Muted</span> : null}
                      </span>
                      <span className="line-clamp-1 text-sm text-muted">{last?.kind === "image" ? "Photo" : last?.kind === "audio" ? "Voice note" : last?.body ?? "Say hello"}</span>
                    </span>
                  </button>
                </li>
              ))}
            </ul>
          )}
        </section>
        <section className={!active ? "hidden min-h-0 lg:grid" : "grid min-h-0"} aria-label="Conversation">
          {!person ? (
            <p className="hidden text-muted lg:block">Choose a conversation.</p>
          ) : closed || !openChat ? (
            <div className="rounded-card border border-field bg-surface p-6">
              <h2 className="text-2xl">{person.name}</h2>
              <p className="mt-2 text-muted">
                {closed ? "This profile is blocked, so the conversation stays closed." : "Messaging opens when you both choose to connect."}
              </p>
              <button type="button" className="mt-4 text-sm font-semibold underline lg:hidden" onClick={() => navigate({ search: { with: "" } })}>
                All messages
              </button>
            </div>
          ) : (
            <div className="grid min-h-0 grid-rows-[auto_1fr_auto] overflow-hidden rounded-card border border-field bg-surface">
              <header className="flex items-center gap-3 border-b border-line px-3 py-2">
                <button type="button" className="min-h-11 text-sm font-semibold underline lg:hidden" onClick={() => navigate({ search: { with: "" } })}>
                  Back
                </button>
                <Portrait person={person} className="size-10 rounded-full" />
                <div className="min-w-0 flex-1">
                  <h2 className="truncate text-lg">{person.name}</h2>
                  <p className="truncate text-sm text-muted">{isMuted ? "Muted · " : ""}{person.course}</p>
                </div>
                <div className="relative">
                  <button
                    type="button"
                    className="grid size-11 place-items-center rounded-full hover:bg-paper"
                    aria-expanded={menu}
                    aria-haspopup="menu"
                    aria-label="Conversation options"
                    onClick={() => {
                      setMenu((open) => !open);
                      setReporting(false);
                    }}
                  >
                    <MoreHorizontal className="size-5" aria-hidden />
                  </button>
                  {menu ? (
                    <div role="menu" className="absolute right-0 z-20 mt-1 w-52 rounded-2xl border border-field bg-surface p-1 shadow-sm">
                      <button type="button" role="menuitem" className="min-h-11 w-full rounded-xl px-3 text-left font-semibold hover:bg-paper" onClick={() => { toggleMute(person.id); setMenu(false); toast(isMuted ? "Unmuted" : "Muted"); }}>
                        {isMuted ? "Unmute" : "Mute"}
                      </button>
                      <button type="button" role="menuitem" className="min-h-11 w-full rounded-xl px-3 text-left font-semibold hover:bg-paper" onClick={() => { toggleArchive(person.id); setMenu(false); navigate({ search: { with: "" } }); toast(isArchived ? "Back in your chats" : "Archived"); }}>
                        {isArchived ? "Unarchive" : "Archive"}
                      </button>
                      <button type="button" role="menuitem" className="min-h-11 w-full rounded-xl px-3 text-left font-semibold hover:bg-paper" onClick={() => setReporting(true)}>
                        Report
                      </button>
                      <button type="button" role="menuitem" className="min-h-11 w-full rounded-xl px-3 text-left font-semibold text-danger hover:bg-paper" onClick={() => { block(person.id); setMenu(false); toast("Blocked. The conversation is closed."); }}>
                        Block
                      </button>
                    </div>
                  ) : null}
                </div>
              </header>
              {reporting ? (
                <form
                  className="grid gap-3 border-b border-line p-4"
                  onSubmit={(event) => {
                    event.preventDefault();
                    report(person.id, reason, note);
                    setReporting(false);
                    setMenu(false);
                    setNote("");
                    toast("Report saved. A copy of this chat is on Safety, and the profile is blocked.");
                    navigate({ search: { with: "" } });
                  }}
                >
                  <p className="font-semibold">Report {person.name}</p>
                  <p className="text-sm text-muted">The chat closes. A copy of what was said stays on Safety.</p>
                  <label className="grid gap-1 text-sm font-semibold" htmlFor="thread-reason">
                    Reason
                    <select id="thread-reason" className={fieldClass} value={reason} onChange={(event) => setReason(event.target.value)}>
                      {reportReasons.map((item) => (
                        <option key={item}>{item}</option>
                      ))}
                    </select>
                  </label>
                  <label className="grid gap-1 text-sm font-semibold" htmlFor="thread-note">
                    What happened
                    <textarea id="thread-note" className={`${fieldClass} min-h-20 py-2`} value={note} onChange={(event) => setNote(event.target.value)} />
                  </label>
                  <div className="flex gap-2">
                    <button type="submit" className={primaryBtn}>Submit report</button>
                    <button type="button" className={quietBtn} onClick={() => setReporting(false)}>Cancel</button>
                  </div>
                </form>
              ) : null}
              <div ref={log} className="grid content-end gap-2 overflow-y-auto p-3" role="log" aria-live="polite" aria-relevant="additions">
                {thread.length === 0 ? (
                  <p className="text-sm text-muted">Start with one true thing. You do not owe a photo or a meeting.</p>
                ) : (
                  thread.map((message) => {
                    const mine = message.fromId === meId;
                    return (
                      <div key={message.id} className={`max-w-[78%] rounded-2xl px-3 py-2 text-[0.95rem] leading-snug ${mine ? "justify-self-end bg-clay text-paper" : "justify-self-start bg-paper text-ink"}`}>
                        {message.kind === "image" && message.media ? (
                          mine || openPhotos.includes(message.id) ? (
                            <img src={message.media} alt="Shared photo" className="mb-1 max-h-56 rounded-xl" />
                          ) : (
                            <button
                              type="button"
                              className="relative mb-1 block overflow-hidden rounded-xl"
                              onClick={() => setOpenPhotos((current) => [...current, message.id])}
                            >
                              <img src={message.media} alt="" className="max-h-56 w-full scale-105 object-cover blur-xl" />
                              <span className="absolute inset-0 grid place-items-center px-3 text-center text-sm font-semibold text-ink">
                                Photo hidden. Tap to view.
                              </span>
                            </button>
                          )
                        ) : null}
                        {message.kind === "audio" && message.media ? (
                          <audio controls src={message.media} className="mb-1 h-10 max-w-full" preload="none">
                            Voice note
                          </audio>
                        ) : null}
                        {message.kind === "audio" && !message.body ? null : <p>{message.kind === "audio" ? `Voice note${message.durationMs ? ` · ${Math.max(1, Math.round(message.durationMs / 1000))}s` : ""}` : message.body}</p>}
                      </div>
                    );
                  })
                )}
              </div>
              <form
                className="flex items-center gap-1 border-t border-line px-2 py-2"
                onSubmit={(event) => {
                  event.preventDefault();
                  sendDraft();
                }}
              >
                <label className="grid size-11 shrink-0 cursor-pointer place-items-center rounded-full text-ink hover:bg-paper" aria-label="Upload a photo">
                  <ImagePlus className="size-5" aria-hidden />
                  <input
                    type="file"
                    accept="image/*"
                    className="sr-only"
                    onChange={(event) => {
                      void onImage(event.target.files?.[0]);
                      event.target.value = "";
                    }}
                  />
                </label>
                {photo ? <img src={photo} alt="Photo ready to send" className="size-11 shrink-0 rounded-lg object-cover" /> : null}
                {recording ? (
                  <p className="flex h-11 flex-1 items-center gap-2 rounded-full bg-paper px-4 text-sm font-semibold" role="status">
                    <span className="size-2 rounded-full bg-danger" aria-hidden />
                    Recording {seconds}s
                  </p>
                ) : (
                  <input
                    id="composer"
                    className="h-11 min-w-0 flex-1 rounded-full border border-field bg-paper px-4 text-base"
                    placeholder="Message"
                    aria-label={`Message ${person.name}`}
                    value={draft}
                    onChange={(event) => setDraft(event.target.value)}
                    onKeyDown={(event) => {
                      if (event.key === "Enter") {
                        event.preventDefault();
                        sendDraft();
                      }
                    }}
                  />
                )}
                {recording ? (
                  <button type="button" className="grid size-11 shrink-0 place-items-center rounded-full hover:bg-paper" aria-label="Cancel recording" onClick={cancelRecord}>
                    <X className="size-5" aria-hidden />
                  </button>
                ) : null}
                {draft.trim() || photo ? (
                  <button type="submit" className="grid size-11 shrink-0 place-items-center rounded-full bg-clay text-paper" aria-label="Send">
                    <SendHorizontal className="size-5" aria-hidden />
                  </button>
                ) : (
                  <button
                    type="button"
                    className={`grid size-11 shrink-0 place-items-center rounded-full ${recording ? "bg-clay text-paper" : "text-ink hover:bg-paper"}`}
                    aria-pressed={recording}
                    aria-label={recording ? "Stop and send voice note" : "Record a voice note"}
                    onClick={() => void toggleRecord()}
                  >
                    <Mic className="size-5" aria-hidden />
                  </button>
                )}
              </form>
            </div>
          )}
        </section>
      </div>
    </div>
  );
}
