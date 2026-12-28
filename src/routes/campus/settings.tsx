import * as Switch from "@radix-ui/react-switch";
import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { useState } from "react";
import { toast } from "sonner";
import { Field, fieldClass, PageTitle, primaryBtn } from "@/components/alma/chrome";
import { emailNotices, pushNotices } from "@/lib/alma/catalog";
import { useAlma } from "@/lib/alma/store";

export const Route = createFileRoute("/campus/settings")({ component: SettingsPage });

function Toggle({
  id,
  label,
  detail,
  checked,
  onChange,
}: {
  id: string;
  label: string;
  detail: string;
  checked: boolean;
  onChange: (value: boolean) => void;
}) {
  return (
    <div className="flex items-center justify-between gap-4 rounded-2xl border border-line bg-surface px-4 py-3">
      <div>
        <label htmlFor={id} className="font-semibold">
          {label}
        </label>
        <p className="text-sm text-muted">{detail}</p>
      </div>
      <Switch.Root
        id={id}
        checked={checked}
        onCheckedChange={onChange}
        className="relative h-7 w-12 shrink-0 rounded-full bg-field data-[state=checked]:bg-clay"
      >
        <Switch.Thumb className="block size-5 translate-x-1 rounded-full bg-paper transition data-[state=checked]:translate-x-6" />
      </Switch.Root>
    </div>
  );
}

function SettingsPage() {
  const account = useAlma((state) => state.accounts.find((item) => item.personId === state.sessionId));
  const me = useAlma((state) => state.people.find((person) => person.id === state.sessionId));
  const setSound = useAlma((state) => state.setSound);
  const setNotice = useAlma((state) => state.setNotice);
  const changePassword = useAlma((state) => state.changePassword);
  const removeAccount = useAlma((state) => state.removeAccount);
  const navigate = useNavigate();
  const [current, setCurrent] = useState("");
  const [next, setNext] = useState("");
  const [confirmName, setConfirmName] = useState("");
  const [passwordError, setPasswordError] = useState("");
  const [deleteError, setDeleteError] = useState("");
  if (!account || !me) return null;

  return (
    <div className="grid max-w-2xl gap-8">
      <PageTitle kicker="Settings" title="How Alma reaches you." text="Every switch is available without opening a hidden panel." />
      <section className="rounded-card border border-line bg-surface p-5" aria-labelledby="install">
        <h2 id="install" className="text-2xl">
          Home screen
        </h2>
        <p className="mt-2 text-muted">
          Alma Mingle can be installed. On a phone, open the browser menu and choose Add to Home Screen. The alerts below apply after it is installed.
        </p>
      </section>
      <section className="grid gap-3" aria-labelledby="sound">
        <h2 id="sound" className="text-2xl">
          Sound
        </h2>
        <Toggle id="sound-toggle" label="Play a sound for new messages" detail="Off by default. Respects a silent room." checked={account.sound} onChange={setSound} />
      </section>
      <section className="grid gap-3" aria-labelledby="email-notes">
        <h2 id="email-notes" className="text-2xl">
          Email
        </h2>
        {emailNotices.map((item) => (
          <Toggle
            key={item.key}
            id={`email-${item.key}`}
            label={item.label}
            detail={item.detail}
            checked={Boolean(account.emailNotices[item.key])}
            onChange={(value) => setNotice("email", item.key, value)}
          />
        ))}
      </section>
      <section className="grid gap-3" aria-labelledby="push-notes">
        <h2 id="push-notes" className="text-2xl">
          Installed app alerts
        </h2>
        {pushNotices.map((item) => (
          <Toggle
            key={item.key}
            id={`push-${item.key}`}
            label={item.label}
            detail={item.detail}
            checked={Boolean(account.pushNotices[item.key])}
            onChange={(value) => setNotice("push", item.key, value)}
          />
        ))}
      </section>
      <form
        className="grid gap-4"
        onSubmit={(event) => {
          event.preventDefault();
          void (async () => {
            const result = await changePassword(current, next);
            if (!result.ok) {
              setPasswordError(result.error);
              return;
            }
            setCurrent("");
            setNext("");
            setPasswordError("");
            toast.success("Password updated.");
          })();
        }}
      >
        <h2 className="text-2xl">Password</h2>
        {passwordError ? (
          <p role="alert" className="text-sm font-semibold text-danger">
            {passwordError}
          </p>
        ) : null}
        <Field id="current-password" label="Current password">
          <input className={fieldClass} type="password" autoComplete="current-password" value={current} onChange={(event) => setCurrent(event.target.value)} />
        </Field>
        <Field id="next-password" label="New password">
          <input className={fieldClass} type="password" autoComplete="new-password" minLength={8} value={next} onChange={(event) => setNext(event.target.value)} />
        </Field>
        <button className={primaryBtn} type="submit">
          Update password
        </button>
      </form>
      <section className="grid gap-3" aria-labelledby="legal">
        <h2 id="legal" className="text-2xl">
          Legal
        </h2>
        <ul className="grid gap-2 text-sm font-semibold">
          <li>
            <Link to="/support" className="underline">Support</Link>
          </li>
          <li>
            <Link to="/contact" className="underline">Contact</Link>
          </li>
          <li>
            <Link to="/terms" className="underline">Terms of use</Link>
          </li>
          <li>
            <Link to="/privacy" className="underline">Privacy</Link>
          </li>
          <li>
            <Link to="/cookies" className="underline">Cookies and storage</Link>
          </li>
          <li>
            <Link to="/safety" className="underline">Community standards</Link>
          </li>
        </ul>
      </section>
      <form
        className="grid gap-4 rounded-card border border-line bg-surface p-5"
        onSubmit={(event) => {
          event.preventDefault();
          void (async () => {
            const result = await removeAccount(confirmName);
            if (!result.ok) {
              setDeleteError(result.error);
              return;
            }
            navigate({ to: "/" });
          })();
        }}
      >
        <h2 className="text-2xl">Delete account</h2>
        <p className="text-sm text-muted">Type your username to remove this profile from the device. The shared preview account cannot be deleted.</p>
        {deleteError ? (
          <p role="alert" className="text-sm font-semibold text-danger">
            {deleteError}
          </p>
        ) : null}
        <Field id="confirm-username" label="Username">
          <input className={fieldClass} value={confirmName} onChange={(event) => setConfirmName(event.target.value)} autoComplete="off" />
        </Field>
        <button className="inline-flex min-h-11 items-center justify-center rounded-full border border-danger px-5 font-semibold text-danger" type="submit">
          Delete account
        </button>
      </form>
    </div>
  );
}
