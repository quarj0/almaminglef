import { createFileRoute, Link } from "@tanstack/react-router";
import { LegalDoc } from "@/components/alma/legal-doc";

export const Route = createFileRoute("/privacy")({ component: PrivacyPage });

function PrivacyPage() {
  return (
    <LegalDoc kicker="Legal" title="Privacy notice">
      <p>
        This notice explains what Alma Mingle keeps about you, why, and the choices you have. It is written for the Ghana Data Protection Act, 2012 (Act 843). Alma does not sell personal information.
      </p>
      <h2>Who this covers</h2>
      <p>Students who are 18 or older. Alma is not for children. If we learn an account belongs to someone under 18, it is closed and the profile is removed.</p>
      <h2>What we keep</h2>
      <ul>
        <li>Account: name, username, email, and a password that is stored only as a secret on the device in this preview.</li>
        <li>Campus profile: university, course, year, gender, date of birth (only your age is shown), what you are here for, prompts, interests, and an optional photo.</li>
        <li>Activity: introductions, saves, blocks, reports, plans you join, circles, and profile views.</li>
        <li>Conversations: text, photos, and voice notes, including who they are with and when they were sent.</li>
        <li>Plan status: whether Plus or Premium is on, and the phone number you type for a future mobile-money charge.</li>
      </ul>
      <h2>Why</h2>
      <ul>
        <li>To run the room: show your profile, open a conversation only when both people say yes, and remember your settings.</li>
        <li>To keep people safe: enforce the age rule, store blocks and reports, and remove content that breaks the standards.</li>
        <li>To run an optional paid plan when you ask for one.</li>
      </ul>
      <h2>Where it lives</h2>
      <p>
        In this preview, the copy stays in your browser on this device. It is not sent to a campus server. When the live service is connected, the same kinds of records move to the Alma account database so you can sign in on another device. The <Link to="/cookies" className="font-semibold text-ink underline">cookies and storage</Link> page lists what the browser keeps.
      </p>
      <h2>Who can see it</h2>
      <p>
        Other students can see your campus profile. They cannot read a conversation unless you can already talk. A block hides you from each other. Paid tools can show you who is interested, who saved you, or who opened your profile. A quiet visit on Premium is not added to the other person’s view list.
      </p>
      <h2>How long</h2>
      <p>
        Profile and conversation records stay until you delete the account or remove a message the product lets you remove. A report is kept long enough to review the complaint. In the preview, clearing the site data in your browser deletes the local copy.
      </p>
      <h2>Your choices</h2>
      <ul>
        <li>Access and correct your profile from the profile page.</li>
        <li>Turn email and installed-app notices off in settings.</li>
        <li>Block or report another student.</li>
        <li>Delete the account from settings. That request also covers the live database once it is connected.</li>
        <li>Ask for a copy of your information, or object to a use that is not required to run the account, by writing to privacy@almamingle.app.</li>
      </ul>
      <p>
        You may also complain to the Data Protection Commission of Ghana if you believe your information has been handled unlawfully.
      </p>
      <h2>Other services</h2>
      <p>
        The pages can load typefaces from Google Fonts, and only after you choose Accept on the cookie banner. That request includes your IP address to Google. Essential only does not make it. Alma does not run advertising, and it does not pass your profile to an ad network.
      </p>
    </LegalDoc>
  );
}
