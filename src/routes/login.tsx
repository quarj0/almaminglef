import { createFileRoute, Link } from "@tanstack/react-router";
import { PublicFrame } from "@/components/alma/chrome";
import { GROK_PROVIDERS, authEnabled, signIn } from "@/lib/auth/client";
import { UserButton } from "@/lib/auth/gates";

export const Route = createFileRoute("/login")({ component: LoginPage });

function LoginPage() {
  return (
    <PublicFrame>
      <main className="mx-auto grid min-h-[70vh] w-full max-w-md place-items-center px-5 py-16">
        <div className="w-full rounded-card border border-line bg-surface p-6">
          <p className="text-sm font-semibold uppercase tracking-wide text-clay">Account</p>
          <h1 className="mt-2 font-serif text-4xl text-ink">Sign in</h1>
          <p className="mt-3 text-muted">Google or X for the account itself. Campus email still goes through the join form.</p>
          <div className="mt-6 grid gap-3">
            {authEnabled ? (
              GROK_PROVIDERS.map((provider) => (
                <button
                  key={provider.providerId}
                  type="button"
                  className="min-h-11 cursor-pointer rounded-2xl border border-line bg-paper px-4 font-semibold text-ink"
                  onClick={() => signIn(provider.providerId, { callbackURL: "/campus" })}
                >
                  Continue with {provider.label}
                </button>
              ))
            ) : (
              <p className="text-sm text-muted">Sign-in is not switched on.</p>
            )}
            <Link to="/sign-in" className="min-h-11 rounded-2xl bg-ink px-4 py-3 text-center font-semibold text-paper">
              Use campus email
            </Link>
          </div>
          <div className="mt-6">
            <UserButton />
          </div>
        </div>
      </main>
    </PublicFrame>
  );
}
