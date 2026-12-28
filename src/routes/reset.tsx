import { createFileRoute } from "@tanstack/react-router";
import { useState } from "react";
import { Field, fieldClass, primaryBtn, PublicFrame } from "@/components/alma/chrome";
import { roomOn } from "@/lib/alma/room";
import { useAlma } from "@/lib/alma/store";

export const Route = createFileRoute("/reset")({ component: Reset });

function Reset() {
  const requestReset = useAlma((state) => state.requestReset);
  const completeReset = useAlma((state) => state.completeReset);
  const [email, setEmail] = useState("");
  const [code, setCode] = useState("");
  const [shown, setShown] = useState("");
  const [ready, setReady] = useState(false);
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [done, setDone] = useState(false);

  return (
    <PublicFrame>
      <form
        className="mx-auto grid max-w-md gap-5 px-4 py-10"
        onSubmit={(event) => {
          event.preventDefault();
          setError("");
          void (async () => {
            if (!ready) {
              const result = await requestReset(email);
              if (!result.ok) {
                setError(result.error);
                return;
              }
              setShown(result.code);
              setReady(true);
              return;
            }
            const result = await completeReset(email, code, password);
            if (!result.ok) {
              setError(result.error);
              return;
            }
            setDone(true);
          })();
        }}
      >
        <h1 className="text-4xl">Reset password</h1>
        <p className="text-muted">
          {roomOn()
            ? "If that email is registered, we send a code. It expires in 15 minutes."
            : "Preview mode shows the code here instead of sending mail."}
        </p>
        {error ? (
          <p role="alert" className="text-sm font-semibold text-danger">
            {error}
          </p>
        ) : null}
        {done ? <p role="status">Password updated. You can sign in with the new one.</p> : null}
        <Field id="reset-email" label="Email">
          <input className={fieldClass} type="email" autoComplete="email" required value={email} onChange={(event) => setEmail(event.target.value)} />
        </Field>
        {ready ? (
          <>
            {shown ? (
              <p className="rounded-2xl bg-surface px-4 py-3 text-sm">
                Preview code: <span className="font-semibold">{shown}</span>
              </p>
            ) : (
              <p className="rounded-2xl bg-surface px-4 py-3 text-sm">If that email is registered, use the reset code that was issued for it.</p>
            )}
            <Field id="reset-code" label="Code">
              <input className={fieldClass} inputMode="numeric" required value={code} onChange={(event) => setCode(event.target.value)} />
            </Field>
            <Field id="reset-password" label="New password">
              <input className={fieldClass} type="password" autoComplete="new-password" minLength={8} required value={password} onChange={(event) => setPassword(event.target.value)} />
            </Field>
          </>
        ) : null}
        <button className={primaryBtn} type="submit">
          {ready ? "Save password" : "Send code"}
        </button>
      </form>
    </PublicFrame>
  );
}
