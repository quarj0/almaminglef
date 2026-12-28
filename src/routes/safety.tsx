import { createFileRoute } from "@tanstack/react-router";
import { PublicFrame } from "@/components/alma/chrome";
import { Standards } from "@/components/alma/standards";

export const Route = createFileRoute("/safety")({ component: Page });

function Page() {
  return (
    <PublicFrame>
      <div className="px-4 py-8 sm:px-6">
        <Standards />
      </div>
    </PublicFrame>
  );
}
