import { createFileRoute, Outlet } from "@tanstack/react-router";
import { Shell } from "@/components/alma/chrome";

export const Route = createFileRoute("/campus")({
  component: () => (
    <Shell>
      <Outlet />
    </Shell>
  ),
});
