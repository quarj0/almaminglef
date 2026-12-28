import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { useState } from "react";
import { toast } from "sonner";
import { Field, primaryBtn, PublicFrame, quietBtn, fieldClass } from "@/components/alma/chrome";
import { roomOn } from "@/lib/alma/room";
import { afterHydration, needsOnboarding, useAlma } from "@/lib/alma/store";

export const Route = createFileRoute("/sign-in")({ component: SignIn });

function SignIn() {
  const navigate = useNavigate();
  const signIn = useAlma((state) => state.signIn);
  const preview = useAlma((state) => state.preview);
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [show, setShow] = useState(false);
  const [error, setError] = useState("");

  return (
    <PublicFrame>
      <div className="mx-auto grid max-w-6xl gap-10 px-4 py-8 sm:px-6 lg:grid-cols-2 lg:py-16">
        <div>
          <h1 className="text-5xl">Pick up the conversation.</h1>
          <p className="mt-4 max-w-md text-lg text-muted">
            Your conversations, saved people, and campus notes stay with your account.
          </p>
        </div>
        <form
          className="grid gap-5 rounded-card border border-line bg-surface p-6"
          onSubmit={(event) => {
            event.preventDefault();
            afterHydration(() => {
              void (async () => {
                const result = await signIn(username, password);
                if (!result.ok) {
                  setError(result.error);
                  return;
                }
                toast.success("Signed in.");
                const next = needsOnboarding(useAlma.getState().account()) ? "/onboard" : "/campus";
                navigate({ to: next });
              })();
            });
          }}
        >
          <h2 className="text-3xl">Sign in</h2>
          {error ? (
            <p className="rounded-2xl bg-paper px-4 py-3 text-sm font-semibold text-danger" role="alert">
              {error}
            </p>
          ) : null}
          <Field id="username" label="Username">
            <input className={fieldClass} autoComplete="username" value={username} onChange={(event) => setUsername(event.target.value)} required />
          </Field>
          <Field id="password" label="Password">
            <input
              className={fieldClass}
              type={show ? "text" : "password"}
              autoComplete="current-password"
              value={password}
              onChange={(event) => setPassword(event.target.value)}
              required
            />
          </Field>
          <button type="button" className="min-h-11 justify-self-start text-sm font-semibold text-clay underline" onClick={() => setShow((value) => !value)}>
            {show ? "Hide password" : "Show password"}
          </button>
          <button type="submit" className={primaryBtn}>
            Sign in
          </button>
          {roomOn() ? null : (
          <button
            type="button"
            className={quietBtn}
            onClick={() => {
              afterHydration(() => {
                preview();
                navigate({ to: "/campus" });
              });
            }}
          >
            Use preview account
          </button>
          )}
          <p className="text-sm text-muted">
            New here? <Link to="/join" className="font-semibold text-ink underline">Join</Link>
            {" · "}
            <Link to="/reset" className="font-semibold text-ink underline">Reset password</Link>
          </p>
        </form>
      </div>
    </PublicFrame>
  );
}
