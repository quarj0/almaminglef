import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { useState } from "react";
import { Field, fieldClass, primaryBtn, PublicFrame } from "@/components/alma/chrome";
import { roomOn } from "@/lib/alma/room";
import { useAlma } from "@/lib/alma/store";

export const Route = createFileRoute("/join")({ component: Join });

function Join() {
  const navigate = useNavigate();
  const register = useAlma((state) => state.register);
  const [error, setError] = useState("");
  const [agreed, setAgreed] = useState(false);
  const [form, setForm] = useState({
    name: "",
    username: "",
    email: "",
    password: "",
  });

  const set = (key: keyof typeof form, value: string) => setForm((current) => ({ ...current, [key]: value }));

  return (
    <PublicFrame>
      <form
        className="mx-auto grid max-w-xl gap-5 px-4 py-8 sm:px-6"
        onSubmit={(event) => {
          event.preventDefault();
          if (!agreed) {
            setError("Agree to the community standards before joining.");
            return;
          }
          void (async () => {
            const result = await register(form);
            if (!result.ok) {
              setError(result.error);
              return;
            }
            if (!result.code) {
              navigate({ to: "/onboard" });
              return;
            }
            navigate({ to: "/verify", search: { email: form.email.trim().toLowerCase(), code: result.code } });
          })();
        }}
      >
        <div>
          <h1 className="text-5xl">Join your campus</h1>
          <p className="mt-3 text-muted">
            Just the account. Campus, course, and who you are here for come after you verify — you can change them later.
          </p>
          <p className="mt-3 text-muted">
            Already registered? <Link to="/sign-in" className="font-semibold text-ink underline">Sign in</Link>
          </p>
        </div>
        {error ? (
          <p className="rounded-2xl bg-surface px-4 py-3 text-sm font-semibold text-danger" role="alert">
            {error}
          </p>
        ) : null}
        <Field id="name" label="Name">
          <input className={fieldClass} autoComplete="name" required value={form.name} onChange={(event) => set("name", event.target.value)} />
        </Field>
        <Field id="username" label="Username" hint="3–20 letters, numbers, dots, or underscores.">
          <input className={fieldClass} autoComplete="username" required value={form.username} onChange={(event) => set("username", event.target.value)} />
        </Field>
        <Field id="email" label="Email" hint={roomOn() ? "Use an email you can open later." : "A campus address is best. Mail delivery is preview-only for now."}>
          <input className={fieldClass} type="email" autoComplete="email" required value={form.email} onChange={(event) => set("email", event.target.value)} />
        </Field>
        <Field id="password" label="Password" hint="At least 8 characters.">
          <input className={fieldClass} type="password" autoComplete="new-password" required minLength={8} value={form.password} onChange={(event) => set("password", event.target.value)} />
        </Field>
        <label className="flex items-start gap-3 text-sm">
          <input className="mt-1 size-5" type="checkbox" checked={agreed} onChange={(event) => setAgreed(event.target.checked)} />
          <span>
            I am 18 or older and I agree to the <Link to="/terms" className="font-semibold underline">terms</Link>, the <Link to="/privacy" className="font-semibold underline">privacy notice</Link>, and the <Link to="/safety" className="font-semibold underline">community standards</Link>. Your date of birth is confirmed when you set up your campus.
          </span>
        </label>
        <button type="submit" className={primaryBtn}>
          Create account
        </button>
      </form>
    </PublicFrame>
  );
}
