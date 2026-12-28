import { createFileRoute, Link } from "@tanstack/react-router";
import { CookieChoicesButton } from "@/components/alma/cookie-consent";
import { LegalDoc } from "@/components/alma/legal-doc";

export const Route = createFileRoute("/cookies")({ component: CookiesPage });

function CookiesPage() {
  return (
    <LegalDoc kicker="Legal" title="Cookies and storage">
      <p>
        Alma Mingle uses a small amount of browser storage so the campus room can stay signed in on this device. There is no advertising cookie and no third-party tracking pixel.
      </p>
      <h2>On this device</h2>
      <ul>
        <li>A local store named alma-mingle keeps your profile, introductions, conversations, plans, and settings for the preview.</li>
        <li>A sign-in session cookie is used when the account service is connected, so you do not type your password on every page.</li>
        <li>The installed app stores the same campus records the website does. Removing the app, or clearing site data, removes that copy.</li>
      </ul>
      <h2>What we do not use</h2>
      <p>No ad cookies. No resale of a browsing history. No hidden tracker that follows you onto other sites.</p>
      <h2>Fonts</h2>
      <p>
        Display fonts load from Google only after you choose Accept on the cookie banner. Essential only keeps the system fonts and does not make that request. Details are in the <Link to="/privacy" className="font-semibold text-ink underline">privacy notice</Link>.
      </p>
      <h2>Your choice</h2>
      <p>The banner remembers Accept or Essential only on this device. You can change it here.</p>
      <CookieChoicesButton />
      <h2>Your control</h2>
      <p>
        You can clear site data in the browser settings. That signs you out of the preview and removes the on-device copy. It does not, by itself, delete a live account once that database is connected. Use Delete account in settings for that.
      </p>
    </LegalDoc>
  );
}
