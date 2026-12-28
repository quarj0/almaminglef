import { createFileRoute } from "@tanstack/react-router";
import { Standards } from "@/components/alma/standards";

export const Route = createFileRoute("/campus/safety")({
  component: () => <Standards />,
});
