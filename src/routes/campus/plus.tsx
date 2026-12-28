import { createFileRoute } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { toast } from "sonner";
import { Field, fieldClass, PageTitle, primaryBtn, quietBtn } from "@/components/alma/chrome";
import { roomOn } from "@/lib/alma/room";
import { hasPlus, hasPremium, pullRoom, useAlma } from "@/lib/alma/store";

export const Route = createFileRoute("/campus/plus")({ component: PlusPage });

const plusPoints = [
  "See who is interested, and who opened your profile",
  "80 introductions a day",
  "One rewind a day",
  "Evening boost",
  "See who is going, and hold a nearly full seat",
  "Smaller rooms, next week, and one hosted plan a month",
  "Join student circles",
];

const premiumPoints = [
  "200 introductions a day",
  "Five rewinds a day",
  "See who saved you",
  "One priority introduction a day",
  "Quiet browse — a visit is not added to their views",
  "Start one circle a month",
  "Host a plan every week",
];

function PlusPage() {
  const account = useAlma((state) => state.accounts.find((item) => item.personId === state.sessionId));
  const boostedDay = useAlma((state) => state.boostedDay);
  const subscribePlus = useAlma((state) => state.subscribePlus);
  const subscribePremium = useAlma((state) => state.subscribePremium);
  const cancelPlus = useAlma((state) => state.cancelPlus);
  const boost = useAlma((state) => state.boost);
  const [phone, setPhone] = useState("");
  const [tier, setTier] = useState<"plus" | "premium">("plus");
  const [error, setError] = useState("");
  const plus = hasPlus(account);
  const premium = hasPremium(account);
  const boosted = boostedDay === new Date().toISOString().slice(0, 10);
  const choice = plus && !premium ? "premium" : tier;

  useEffect(() => {
    if (!roomOn()) return;
    const params = new URLSearchParams(window.location.search);
    if (!params.get("reference") && !params.get("trxref")) return;
    let tries = 0;
    const timer = window.setInterval(() => {
      tries += 1;
      void pullRoom();
      if (tries >= 4) window.clearInterval(timer);
    }, 2000);
    return () => window.clearInterval(timer);
  }, []);

  return (
    <div className="grid gap-8">
      <PageTitle
        kicker="Plans"
        title={premium ? "Alma Premium is on." : plus ? "Alma Plus is on." : "Two paid plans. Safety stays free."}
        text="Messages, blocks, and reports stay free. Plus is for seeing. Premium adds reach, quiet visits, and the rooms you start yourself."
      />
      <div className="grid gap-4 lg:grid-cols-3">
        <section className="rounded-card border border-line bg-surface p-5" aria-labelledby="free-plan">
          <h2 id="free-plan" className="text-2xl">
            Free
          </h2>
          <p className="mt-1 text-sm text-muted">GHS 0</p>
          <ul className="mt-4 grid gap-2 text-sm">
            <li>Discover, save, and mutual messages</li>
            <li>20 introductions a day</li>
            <li>Counts for views and interest</li>
            <li>Public campus plans</li>
          </ul>
        </section>
        <section className={`rounded-card border bg-surface p-5 ${plus && !premium ? "border-clay" : "border-line"}`} aria-labelledby="plus-plan">
          <h2 id="plus-plan" className="text-2xl">
            Alma Plus
          </h2>
          <p className="mt-1 text-sm font-semibold text-clay">GHS 29 / month</p>
          <ul className="mt-4 grid gap-2 text-sm">
            {plusPoints.map((item) => (
              <li key={item}>{item}</li>
            ))}
          </ul>
        </section>
        <section className={`rounded-card border bg-surface p-5 ${premium ? "border-clay" : "border-line"}`} aria-labelledby="premium-plan">
          <h2 id="premium-plan" className="text-2xl">
            Alma Premium
          </h2>
          <p className="mt-1 text-sm font-semibold text-clay">GHS 59 / month</p>
          <p className="mt-3 text-sm font-semibold">Everything in Plus, and</p>
          <ul className="mt-2 grid gap-2 text-sm">
            {premiumPoints.map((item) => (
              <li key={item}>{item}</li>
            ))}
          </ul>
        </section>
      </div>
      {plus ? (
        <section className="grid gap-4 rounded-card border border-line bg-surface p-5" aria-labelledby="plan-on">
          <h2 id="plan-on" className="text-2xl">
            This month
          </h2>
          <p className="text-muted">
            {premium ? "Premium is on. " : "Plus is on. "}
            {roomOn() ? "Paystack confirmed this plan." : "Preview billing did not send a mobile-money request."}
            {premium ? " Quiet browse is on." : ""}
          </p>
          <div className="flex flex-col gap-3 sm:flex-row sm:flex-wrap">
            <button
              type="button"
              className={primaryBtn}
              disabled={boosted}
              onClick={() => {
                void (async () => {
                  const result = await boost();
                  toast(result.ok ? "Your profile leads the list until midnight." : result.error);
                })();
              }}
            >
              {boosted ? "Boost already used today" : "Boost until midnight"}
            </button>
            <button
              type="button"
              className={quietBtn}
              onClick={() => {
                void (async () => {
                  const result = await cancelPlus();
                  toast(
                    result.ok
                      ? roomOn()
                        ? "The plan is off. A charge already taken is not refunded."
                        : "The paid plan ended on this device."
                      : result.error,
                  );
                })();
              }}
            >
              End plan
            </button>
          </div>
        </section>
      ) : null}
      {!premium ? (
        <form
          className="grid max-w-xl gap-4 rounded-card border border-line bg-surface p-5"
          onSubmit={(event) => {
            event.preventDefault();
            void (async () => {
              const result = await (choice === "premium" ? subscribePremium(phone) : subscribePlus(phone));
              if (!result.ok) {
                setError(result.error);
                return;
              }
              setError("");
              if (roomOn()) return;
              toast.success(choice === "premium" ? "Alma Premium is on. Nothing was charged." : "Alma Plus is on. Nothing was charged.");
            })();
          }}
        >
          <h2 className="text-2xl">{plus ? "Move to Alma Premium" : "Pay with mobile money"}</h2>
          <p className="text-sm text-muted">
            {roomOn()
              ? "MTN, Telecel, or AirtelTigo. You confirm the amount on Paystack. The plan starts after the payment succeeds."
              : "MTN, Telecel, or AirtelTigo. This checkout is a preview — no charge is sent."}
          </p>
          {plus ? null : (
            <fieldset className="grid gap-2 border-0 p-0">
              <legend className="text-sm font-semibold">Plan</legend>
              <label className="flex min-h-11 items-center gap-3">
                <input type="radio" name="tier" checked={tier === "plus"} onChange={() => setTier("plus")} />
                Alma Plus · GHS 29
              </label>
              <label className="flex min-h-11 items-center gap-3">
                <input type="radio" name="tier" checked={tier === "premium"} onChange={() => setTier("premium")} />
                Alma Premium · GHS 59
              </label>
            </fieldset>
          )}
          {error ? (
            <p className="text-sm font-semibold text-danger" role="alert">
              {error}
            </p>
          ) : null}
          <Field id="momo" label="Mobile money number" hint="10 digits, starting with 0.">
            <input className={fieldClass} inputMode="numeric" autoComplete="tel" value={phone} onChange={(event) => setPhone(event.target.value)} required />
          </Field>
          <button type="submit" className={`${primaryBtn} self-start`}>
            {choice === "premium" ? "Start Alma Premium · GHS 59" : "Start Alma Plus · GHS 29"}
          </button>
        </form>
      ) : null}
    </div>
  );
}
