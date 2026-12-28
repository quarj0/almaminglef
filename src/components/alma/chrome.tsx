import { Link, useNavigate, useRouterState } from "@tanstack/react-router";
import {
  Bookmark,
  CalendarDays,
  Compass,
  Eye,
  House,
  LogOut,
  Menu,
  MessageCircle,
  Settings,
  Shield,
  Sparkles,
  UserRound,
  Users,
} from "lucide-react";
import { cloneElement, isValidElement, useEffect, useState, type ReactElement, type ReactNode } from "react";
import { SiteFooter } from "@/components/alma/site-footer";
import { cn } from "@/lib/cn";
import { roomOn } from "@/lib/alma/room";
import { useAlma, needsOnboarding, openRoom, pullRoom } from "@/lib/alma/store";
import type { Person } from "@/lib/alma/types";

export const fieldClass =
  "min-h-11 w-full rounded-2xl border border-field bg-surface px-4 text-base text-ink placeholder:text-muted";

export const primaryBtn =
  "inline-flex min-h-11 items-center justify-center gap-2 rounded-full bg-clay px-5 text-base font-semibold text-paper hover:opacity-90 disabled:opacity-50";

export const quietBtn =
  "inline-flex min-h-11 items-center justify-center gap-2 rounded-full border border-field bg-surface px-5 text-base font-semibold text-ink hover:border-clay";

export function Mark({ className }: { className?: string }) {
  return (
    <span
      className={cn("grid size-10 place-items-center rounded-2xl bg-clay font-display text-lg text-paper", className)}
      aria-hidden
    >
      A
    </span>
  );
}

export function Portrait({
  person,
  className,
}: {
  person: Pick<Person, "name" | "tone" | "photo">;
  className?: string;
}) {
  if (person.photo) {
    return <img src={person.photo} alt="" className={cn("object-cover", className)} />;
  }
  const initials = person.name
    .split(" ")
    .slice(0, 2)
    .map((part) => part[0])
    .join("");
  return (
    <span
      aria-hidden
      className={cn(
        "grid place-items-center font-display text-paper",
        person.tone === "clay" ? "bg-clay" : "bg-ink",
        className,
      )}
    >
      {initials}
    </span>
  );
}

export function Field({
  id,
  label,
  hint,
  error,
  children,
}: {
  id: string;
  label: string;
  hint?: string;
  error?: string;
  children: ReactNode;
}) {
  const described = [hint ? `${id}-hint` : "", error ? `${id}-error` : ""].filter(Boolean).join(" ") || undefined;
  const control = isValidElement(children)
    ? cloneElement(children as ReactElement<{ id?: string; "aria-describedby"?: string; "aria-invalid"?: boolean }>, {
        id,
        "aria-describedby": described,
        "aria-invalid": Boolean(error) || undefined,
      })
    : children;
  return (
    <div className="grid gap-2">
      <label htmlFor={id} className="text-sm font-semibold text-ink">
        {label}
      </label>
      {control}
      {hint ? (
        <p id={`${id}-hint`} className="text-sm text-muted">
          {hint}
        </p>
      ) : null}
      {error ? (
        <p id={`${id}-error`} className="text-sm font-semibold text-danger" role="alert">
          {error}
        </p>
      ) : null}
    </div>
  );
}

const nav = [
  { to: "/campus", label: "Home", icon: House, exact: true },
  { to: "/campus/discover", label: "Discover", icon: Compass },
  { to: "/campus/messages", label: "Messages", icon: MessageCircle },
  { to: "/campus/saved", label: "Saved", icon: Bookmark },
  { to: "/campus/profile", label: "Profile", icon: UserRound },
  { to: "/campus/plans", label: "Plans", icon: CalendarDays },
  { to: "/campus/groups", label: "Circles", icon: Users },
  { to: "/campus/plus", label: "Plus", icon: Sparkles },
  { to: "/campus/insights", label: "Insights", icon: Eye },
  { to: "/campus/safety", label: "Safety", icon: Shield },
  { to: "/campus/settings", label: "Settings", icon: Settings },
] as const;

export function Shell({ children }: { children: ReactNode }) {
  const navigate = useNavigate();
  const path = useRouterState({ select: (state) => state.location.pathname });
  const hydrated = useAlma((state) => state.hydrated);
  const sessionId = useAlma((state) => state.sessionId);
  const account = useAlma((state) => state.accounts.find((item) => item.personId === state.sessionId));
  const me = useAlma((state) => state.people.find((person) => person.id === state.sessionId));
  const signOut = useAlma((state) => state.signOut);
  const [menu, setMenu] = useState(false);

  useEffect(() => {
    let cancel = false;
    const start = () => {
      if (!cancel) void openRoom();
    };
    if (!useAlma.persist.hasHydrated()) {
      return useAlma.persist.onFinishHydration(start);
    }
    start();
    return () => {
      cancel = true;
    };
  }, []);

  useEffect(() => {
    if (!hydrated) return;
    if (!sessionId) {
      navigate({ to: "/sign-in" });
      return;
    }
    if (needsOnboarding(account)) navigate({ to: "/onboard" });
  }, [hydrated, sessionId, account, navigate]);

  useEffect(() => {
    if (!hydrated || !sessionId || !roomOn()) return;
    const tick = () => {
      if (document.visibilityState === "visible") void pullRoom();
    };
    const timer = window.setInterval(tick, 10000);
    document.addEventListener("visibilitychange", tick);
    return () => {
      window.clearInterval(timer);
      document.removeEventListener("visibilitychange", tick);
    };
  }, [hydrated, sessionId]);

  if (!hydrated || !me || needsOnboarding(account)) {
    return (
      <main id="main" className="grid min-h-screen place-items-center px-6">
        <p role="status">Opening your campus…</p>
      </main>
    );
  }

  return (
    <div className="h-dvh overflow-hidden bg-paper text-ink lg:grid lg:grid-cols-[16rem_1fr]">
      <aside className="hidden h-dvh overflow-y-auto border-r border-line bg-surface lg:sticky lg:top-0 lg:flex lg:flex-col lg:px-4 lg:py-6">
        <Link to="/campus" className="mb-8 flex items-center gap-3 rounded-2xl px-2">
          <Mark />
          <span>
            <span className="block font-display text-lg leading-none">Alma Mingle</span>
            <span className="text-sm text-muted">Campus, with care</span>
          </span>
        </Link>
        <nav aria-label="Campus" className="grid gap-1">
          {nav.map((item) => {
            const active = "exact" in item ? path === item.to : path.startsWith(item.to);
            const Icon = item.icon;
            return (
              <Link
                key={item.to}
                to={item.to}
                aria-current={active ? "page" : undefined}
                className={cn(
                  "flex min-h-11 items-center gap-3 rounded-2xl px-3 text-base font-semibold",
                  active ? "bg-clay text-paper" : "text-ink hover:bg-paper",
                )}
              >
                <Icon className="size-5" aria-hidden />
                {item.label}
              </Link>
            );
          })}
        </nav>
        <button
          type="button"
          className="mt-auto flex min-h-11 items-center gap-3 rounded-2xl px-3 text-base font-semibold text-ink hover:bg-paper"
          onClick={() => {
            signOut();
            navigate({ to: "/" });
          }}
        >
          <LogOut className="size-5" aria-hidden />
          Sign out
        </button>
      </aside>
      <div className="flex h-dvh min-h-0 flex-col">
        <header className="flex items-center justify-between gap-3 border-b border-line bg-surface px-4 py-3 lg:hidden">
          <Link to="/campus" className="flex items-center gap-2 font-display text-lg">
            <Mark className="size-9 text-base" />
            Alma
          </Link>
          <button
            type="button"
            className={quietBtn}
            aria-expanded={menu}
            aria-controls="campus-menu"
            onClick={() => setMenu((open) => !open)}
          >
            <Menu className="size-5" aria-hidden />
            Menu
          </button>
        </header>
        {menu ? (
          <nav id="campus-menu" aria-label="Campus" className="grid gap-1 border-b border-line bg-surface p-3 lg:hidden">
            {nav.map((item) => (
              <Link
                key={item.to}
                to={item.to}
                className="flex min-h-11 items-center rounded-2xl px-3 font-semibold"
                onClick={() => setMenu(false)}
              >
                {item.label}
              </Link>
            ))}
            <button
              type="button"
              className="flex min-h-11 items-center rounded-2xl px-3 text-left font-semibold"
              onClick={() => {
                signOut();
                navigate({ to: "/" });
              }}
            >
              Sign out
            </button>
          </nav>
        ) : null}
        <main id="main" className="flex min-h-0 flex-1 flex-col overflow-y-auto px-4 py-6 pb-24 sm:px-6 lg:px-10 lg:pb-10">
          {children}
        </main>
        <nav aria-label="Primary" className="fixed inset-x-0 bottom-0 z-20 grid grid-cols-5 border-t border-line bg-surface lg:hidden">
          {nav.slice(0, 5).map((item) => {
            const active = "exact" in item ? path === item.to : path.startsWith(item.to);
            const Icon = item.icon;
            return (
              <Link
                key={item.to}
                to={item.to}
                aria-current={active ? "page" : undefined}
                className={cn(
                  "flex min-h-14 flex-col items-center justify-center gap-1 text-xs font-semibold",
                  active ? "text-clay" : "text-muted",
                )}
              >
                <Icon className="size-5" aria-hidden />
                {item.label}
              </Link>
            );
          })}
        </nav>
      </div>
    </div>
  );
}

export function PageTitle({ kicker, title, text }: { kicker: string; title: string; text: string }) {
  return (
    <header className="mb-6 max-w-2xl">
      <p className="text-sm font-semibold uppercase tracking-wide text-clay">{kicker}</p>
      <h1 className="mt-2 text-4xl text-ink">{title}</h1>
      <p className="mt-3 text-base text-muted">{text}</p>
    </header>
  );
}

export function PublicFrame({ children }: { children: ReactNode }) {
  return (
    <div className="min-h-screen bg-paper text-ink">
      <header className="mx-auto flex max-w-6xl items-center justify-between gap-3 px-4 py-5 sm:px-6">
        <Link to="/" className="flex items-center gap-3">
          <Mark />
          <span className="font-display text-xl">Alma Mingle</span>
        </Link>
        <nav aria-label="Account" className="flex items-center gap-2">
          <Link to="/sign-in" className={quietBtn}>
            Sign in
          </Link>
          <Link
            to="/join"
            className="hidden min-h-11 items-center justify-center rounded-full bg-clay px-5 text-base font-semibold text-paper hover:opacity-90 sm:inline-flex"
          >
            Join
          </Link>
        </nav>
      </header>
      <main id="main">{children}</main>
      <SiteFooter />
    </div>
  );
}
