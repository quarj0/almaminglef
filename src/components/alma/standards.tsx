export function Standards() {
  const rules = [
    {
      title: "Eighteen and in school",
      text: "Alma Mingle is only for university students who are 18 or older. Do not invite anyone younger.",
    },
    {
      title: "Consent is the whole conversation",
      text: "A match is not a yes to anything else. Stop when someone asks. Do not pressure for photos, meetings, or personal details.",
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
    </div>
  );
}
