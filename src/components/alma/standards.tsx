import { useAlma } from "@/lib/alma/store";

export function Standards() {
  const reports = useAlma((state) => state.reports);
  const people = useAlma((state) => state.people);
  const meId = useAlma((state) => state.sessionId);
  const rules = [
    {
      title: "Eighteen and in school",
      text: "Alma Mingle is only for university students who are 18 or older. Do not invite anyone younger.",
    },
    {
      title: "Consent is the whole conversation",
      text: "Agreeing to talk is not a yes to anything else. Stop when someone asks. Do not pressure for photos, meetings, or personal details.",
    },
    {
      title: "Be a real person",
      text: "Use your own name and a campus email when the live service connects. Impersonation is removed.",
    },
    {
      title: "No hate, no hunting",
      text: "Slurs, harassment, stalking, and unsolicited sexual content are not allowed. Block and report stay one tap away.",
    },
    {
      title: "Meet in public first",
      text: "If you meet, choose a campus place in daylight and tell a friend where you are going.",
    },
  ];
  return (
    <div className="mx-auto max-w-3xl">
      <p className="text-sm font-semibold uppercase tracking-wide text-clay">Safety</p>
      <h1 className="mt-2 text-4xl">Community standards</h1>
      <p className="mt-3 text-muted">
        Alma Mingle is a campus room, not a street. These rules are the product, not the fine print.
      </p>
      <ol className="mt-8 grid gap-4">
        {rules.map((rule, index) => (
          <li key={rule.title} className="rounded-card border border-line bg-surface p-5">
            <p className="text-sm font-semibold text-clay">0{index + 1}</p>
            <h2 className="mt-1 text-2xl">{rule.title}</h2>
            <p className="mt-2 text-ink">{rule.text}</p>
          </li>
        ))}
      </ol>
      <section className="mt-8" aria-labelledby="help-now">
        <h2 id="help-now" className="text-2xl">If you are in danger</h2>
        <p className="mt-2 text-ink">
          A threat, a demand for money, or someone threatening to share a private image is not something to handle inside the chat. Do not pay. Do not reply. Keep the copy on this page, then call.
        </p>
        <ul className="mt-4 grid gap-2 text-sm font-semibold">
          <li><a className="underline" href="tel:191">Police — 191</a> or <a className="underline" href="tel:112">112</a></li>
          <li><a className="underline" href="tel:0551000900">DOVVSU — 055 100 0900</a></li>
          <li><a className="underline" href="tel:292">Cyber Security Authority — 292</a></li>
          <li><a className="underline" href="https://wa.me/233501603111">WhatsApp — 050 160 3111</a></li>
          <li><a className="underline" href="mailto:report@csa.gov.gh">report@csa.gov.gh</a></li>
        </ul>
      </section>
      {reports.length > 0 ? (
        <section className="mt-8" aria-labelledby="kept-reports">
          <h2 id="kept-reports" className="text-2xl">Reports kept on this device</h2>
          <p className="mt-2 text-muted">Blocking closed the chat. This copy stays so you can show what was said.</p>
          <ul className="mt-4 grid gap-4">
            {reports.map((report) => {
              const person = people.find((item) => item.id === report.personId);
              return (
                <li key={`${report.personId}-${report.at}`} className="rounded-card border border-line bg-surface p-5">
                  <p className="font-semibold">{person?.name ?? "Student"} · {report.reason}</p>
                  <p className="text-sm text-muted">{new Date(report.at).toLocaleString()}</p>
                  {report.note ? <p className="mt-2">{report.note}</p> : null}
                  <ol className="mt-3 grid gap-2">
                    {report.thread.length === 0 ? <li className="text-sm text-muted">No messages were in the chat.</li> : null}
                    {report.thread.map((line, index) => (
                      <li key={`${line.at}-${index}`} className="text-sm">
                        <span className="font-semibold">{line.fromId === meId ? "You" : person?.name.split(" ")[0] ?? "Them"}: </span>
                        {line.kind === "image" ? "Photo" : line.kind === "audio" ? "Voice note" : line.body}
                      </li>
                    ))}
                  </ol>
                </li>
              );
            })}
          </ul>
        </section>
      ) : null}
    </div>
  );
}
