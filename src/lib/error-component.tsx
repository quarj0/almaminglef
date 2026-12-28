import type { ErrorComponentProps } from "@tanstack/react-router";
import { Link } from "@tanstack/react-router";

const FALLBACK_MESSAGE = "An unexpected error occurred. Try reloading the page.";

function errorMessage(error: unknown): string {
  if (error instanceof Error && error.message) return error.message;
  if (typeof error === "string" && error) return error;
  return FALLBACK_MESSAGE;
}

export function AppErrorComponent({ error }: ErrorComponentProps) {
  return (
    <main id="main" className="grid min-h-screen place-items-center bg-paper px-6 text-center text-ink">
      <div className="max-w-md">
        <h1 className="font-display text-4xl">Something went wrong</h1>
        <p className="mt-3 text-sm break-words text-muted">{errorMessage(error)}</p>
      </div>
    </main>
  );
}

export function NotFound() {
  return (
    <main id="main" className="grid min-h-screen place-items-center bg-paper px-6 text-center text-ink">
      <div className="max-w-md">
        <h1 className="font-display text-4xl">That page is not on campus.</h1>
        <p className="mt-3 text-muted">The link may be old. Start again from the front door.</p>
        <Link
          to="/"
          className="mt-6 inline-flex min-h-11 items-center justify-center rounded-full bg-clay px-5 font-semibold text-paper"
        >
          Back home
        </Link>
      </div>
    </main>
  );
}