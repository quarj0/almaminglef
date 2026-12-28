import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { useState } from "react";
import { toast } from "sonner";
import { Field, fieldClass, primaryBtn, PublicFrame } from "@/components/alma/chrome";
import { afterHydration, useAlma } from "@/lib/alma/store";

export const Route = createFileRoute("/verify")({
  validateSearch: (search: Record<string, unknown>) => ({
    email: typeof search.email === "string" ? search.email : "",
    code: typeof search.code === "string" ? search.code : "",
  }),
  component: Verify,
});

function Verify() {
  const { email, code } = Route.useSearch();
  const navigate = useNavigate();
  const verify = useAlma((state) => state.verify);
  const [otp, setOtp] = useState("");
  const [error, setError] = useState("");

  return (
    <PublicFrame>
      <form
        className="mx-auto grid max-w-md gap-5 px-4 py-10"
        onSubmit={(event) => {
          event.preventDefault();
          afterHydration(() => {
            const result = verify(email, otp);
            if (!result.ok) {
              setError(result.error);
              return;
            }
            toast.success("Account verified.");
            navigate({ to: "/onboard" });
          });
        }}
      >
        <h1 className="text-4xl">Verify your email</h1>
        <p className="text-muted">
          A live mailbox is not connected yet. Your preview code for <span className="font-semibold text-ink">{email || "your email"}</span> is{" "}
          <span className="font-semibold text-ink">{code || "missing"}</span>.
        </p>
        {error ? (
          <p role="alert" className="text-sm font-semibold text-danger">
            {error}
          </p>
        ) : null}
        <Field id="otp" label="6-digit code">
          <input
            className={`${fieldClass} text-center tracking-widest`}
            inputMode="numeric"
            autoComplete="one-time-code"
            maxLength={6}
            required
            value={otp}
            onChange={(event) => setOtp(event.target.value)}
          />
        </Field>
        <button className={primaryBtn} type="submit">
          Confirm and continue
        </button>
      </form>
    </PublicFrame>
  );
}
