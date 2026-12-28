import { createFileRoute, Link } from "@tanstack/react-router";
import { LegalDoc } from "@/components/alma/legal-doc";

export const Route = createFileRoute("/terms")({ component: TermsPage });

function TermsPage() {
  return (
    <LegalDoc kicker="Legal" title="Terms of use">
      <p>
        Alma Mingle is a campus room for university students who are 18 or older. These terms cover the website, the installed app, and the preview that keeps a copy on your device.
      </p>
      <h2>Who may join</h2>
      <p>
        You must be 18 or older and a university student. You use your own name. You do not create an account for someone else, and you do not invite anyone under 18.
      </p>
      <h2>What the room is</h2>
      <p>
        Alma is for classmates: friendship, time together, study, activities, or all of those. A conversation opens only when both people say yes. Nothing in the product is a promise that someone will reply, meet, or stay.
      </p>
      <h2>Your account</h2>
      <p>
        You keep your password private. You can update your profile, turn notices on or off, and delete the account from settings. In the preview, deletion removes the profile from that device. The shared preview profile used to look around cannot be deleted.
      </p>
      <h2>What you post</h2>
      <p>
        Photos, voice notes, prompts, and messages are yours. You give Alma permission to show them to the students the product is built to show them to: your profile to people in the room, and a conversation only to the person you can already talk with. Do not post anyone else’s private information.
      </p>
      <h2>Conduct</h2>
      <p>
        The <Link to="/safety" className="font-semibold text-ink underline">community standards</Link> are part of these terms. Harassment, hate, impersonation, stalking, spam, and sexual pressure are grounds to close a conversation or an account. Block and report are available on profiles and in chats.
      </p>
      <h2>Paid plans</h2>
      <p>
        Looking around is free, with a daily introduction limit. Alma Plus and Alma Premium add optional tools. Prices are shown before you confirm. In this preview, choosing a plan records it on your device and does not send a mobile-money charge. When live billing is connected, a charge will happen only after you confirm the amount and the number.
      </p>
      <p>You can end a plan from the plan page. Ending a plan removes the extra tools. It does not delete your account.</p>
      <h2>Safety tools</h2>
      <p>
        Alma can hide a person you block, keep a report, and remove content that breaks the standards. We do not guarantee that every report is reviewed instantly in the preview, because reports stay on the device until the trust desk is connected.
      </p>
      <h2>The service can change</h2>
      <p>
        Campuses, limits, and plan tools can change. If a change limits a paid plan you already have, the plan page will say so before the next period. These terms can be updated. The date at the top is the version in force. Continuing to use Alma after that date means you accept the update.
      </p>
      <h2>Liability</h2>
      <p>
        Alma is a place to find classmates. It is not a party to your meetings. Meet in a public campus place and tell someone where you are going. To the extent the law allows, Alma is not liable for what another student says or does off the product. Nothing here limits liability that Ghanaian law does not allow to be limited.
      </p>
      <h2>Law</h2>
      <p>These terms are governed by the laws of the Republic of Ghana.</p>
    </LegalDoc>
  );
}
