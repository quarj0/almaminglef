import { Link } from "@tanstack/react-router";

const columns = [
  {
    title: "Product",
    links: [
      ["/", "Home"],
      ["/join", "Join"],
      ["/sign-in", "Sign in"],
    ],
  },
  {
    title: "Help",
    links: [
      ["/support", "Support"],
      ["/contact", "Contact"],
      ["/safety", "Safety"],
    ],
  },
  {
    title: "Legal",
    links: [
      ["/terms", "Terms of use"],
      ["/privacy", "Privacy"],
      ["/cookies", "Cookies and storage"],
    ],
  },
] as const;

export function SiteFooter() {
  return (
    <footer className="border-t border-line bg-ink text-paper">
      <div className="mx-auto grid max-w-6xl gap-8 px-4 py-10 sm:px-6 md:grid-cols-2 lg:grid-cols-4">
        <div>
          <p className="font-display text-2xl">Alma Mingle</p>
          <p className="mt-3 max-w-sm text-sm text-paper/80">
            A campus room for university students, 18 and older. Classmates, study, plans, and conversations that open only when both people say yes.
          </p>
        </div>
        {columns.map((column) => (
          <nav key={column.title} aria-label={column.title}>
            <h2 className="text-sm font-semibold uppercase tracking-wide text-paper/70">{column.title}</h2>
            <ul className="mt-3 grid gap-2">
              {column.links.map(([to, label]) => (
                <li key={to + label}>
                  <Link to={to} className="text-sm font-semibold underline decoration-paper/40 underline-offset-4 hover:decoration-paper">
                    {label}
                  </Link>
                </li>
              ))}
            </ul>
          </nav>
        ))}
      </div>
      <div className="border-t border-paper/15">
        <p className="mx-auto max-w-6xl px-4 py-4 text-sm text-paper/70 sm:px-6">
          © {new Date().getFullYear()} Alma Mingle. Students only. Not for anyone under 18.
        </p>
      </div>
    </footer>
  );
}
