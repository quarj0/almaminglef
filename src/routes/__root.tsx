import { createRootRoute, HeadContent, Outlet, Scripts, useRouterState } from "@tanstack/react-router";
import { useEffect } from "react";
import { AuthProvider } from "@/lib/auth/provider";
import { PreviewHostBridge } from "@/components/preview-host-bridge";
import { CookieConsent } from "@/components/alma/cookie-consent";
import { Toaster } from "sonner";
import appCss from "../styles.css?url";

export const Route = createRootRoute({
  head: () => ({
    meta: [
      { charSet: "utf-8" },
      { name: "viewport", content: "width=device-width, initial-scale=1" },
      { title: "Alma Mingle" },
      {
        name: "description",
        content:
          "Alma Mingle is a campus room for university students. Friendship, study, activities, and conversations. 18 and older.",
      },
      { name: "theme-color", content: "#f4efe6" },
      { name: "color-scheme", content: "light" },
    ],
    links: [
      { rel: "icon", type: "image/svg+xml", href: "/favicon.svg" },
      { rel: "stylesheet", href: appCss },
      { rel: "manifest", href: "/__grok/manifest.webmanifest" },
      { rel: "apple-touch-icon", href: "/__grok/icon-180.png" },
    ],
  }),
  component: Root,
});

function titleFor(pathname: string) {
  if (pathname === "/") return "Alma Mingle";
  if (pathname === "/join") return "Join · Alma Mingle";
  if (pathname === "/onboard") return "Set up your campus · Alma Mingle";
  if (pathname === "/sign-in") return "Sign in · Alma Mingle";
  if (pathname === "/verify") return "Verify email · Alma Mingle";
  if (pathname === "/reset") return "Reset password · Alma Mingle";
  if (pathname === "/safety" || pathname === "/campus/safety") return "Safety · Alma Mingle";
  if (pathname === "/terms") return "Terms · Alma Mingle";
  if (pathname === "/privacy") return "Privacy · Alma Mingle";
  if (pathname === "/cookies") return "Cookies · Alma Mingle";
  if (pathname === "/support") return "Support · Alma Mingle";
  if (pathname === "/contact") return "Contact · Alma Mingle";
  if (pathname === "/campus" || pathname === "/campus/") return "Home · Alma Mingle";
  if (pathname.startsWith("/campus/discover")) return "Discover · Alma Mingle";
  if (pathname.startsWith("/campus/messages")) return "Messages · Alma Mingle";
  if (pathname.startsWith("/campus/saved")) return "Saved · Alma Mingle";
  if (pathname.startsWith("/campus/profile")) return "Your profile · Alma Mingle";
  if (pathname.startsWith("/campus/people/")) return "Student · Alma Mingle";
  if (pathname.startsWith("/campus/insights")) return "Insights · Alma Mingle";
  if (pathname.startsWith("/campus/plans")) return "Campus plans · Alma Mingle";
  if (pathname.startsWith("/campus/groups")) return "Circles · Alma Mingle";
  if (pathname.startsWith("/campus/plus")) return "Alma Plus · Alma Mingle";
  if (pathname.startsWith("/campus/settings")) return "Settings · Alma Mingle";
  return "Page not found · Alma Mingle";
}

function DocumentFrame() {
  const pathname = useRouterState({ select: (state) => state.location.pathname });
  useEffect(() => {
    document.title = titleFor(pathname);
  }, [pathname]);
  return null;
}

function Root() {
  return (
    <html lang="en" suppressHydrationWarning>
      <head>
        <HeadContent />
      </head>
      <body>
        <PreviewHostBridge />
        <a className="skip-link" href="#main">
          Skip to content
        </a>
        <AuthProvider>
          <DocumentFrame />
          <Outlet />
          <CookieConsent />
        </AuthProvider>
        <Toaster
          position="top-center"
          toastOptions={{
            style: {
              background: "#1a1714",
              color: "#f4efe6",
              border: "none",
            },
          }}
        />
        <Scripts />
      </body>
    </html>
  );
}