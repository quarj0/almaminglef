import { Link, useRouterState } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { primaryBtn, quietBtn } from "@/components/alma/chrome";

const KEY = "alma-cookie-consent";
const EVENT = "alma-cookie-consent";
const FONT_HREF =
  "https://fonts.googleapis.com/css2?family=Fraunces:opsz,wght@9..144,560;9..144,650&family=Source+Sans+3:ital,wght@0,400;0,600;0,700;1,400&display=swap";

function readChoice() {
  try {
    return localStorage.getItem(KEY);
  } catch {
    return "essential";
  }
}

function storeChoice(value: "all" | "essential") {
  try {
    localStorage.setItem(KEY, value);
  } catch {
    /* private mode still hides the banner for this view */
  }
  window.dispatchEvent(new Event(EVENT));
}

export function loadCampusFonts() {
  if (typeof document === "undefined" || document.querySelector("link[data-alma-fonts]")) return;
  const preconnect = document.createElement("link");
  preconnect.rel = "preconnect";
  preconnect.href = "https://fonts.googleapis.com";
  const preconnectStatic = document.createElement("link");
  preconnectStatic.rel = "preconnect";
  preconnectStatic.href = "https://fonts.gstatic.com";
  preconnectStatic.crossOrigin = "anonymous";
  const sheet = document.createElement("link");
  sheet.rel = "stylesheet";
  sheet.href = FONT_HREF;
  sheet.dataset.almaFonts = "true";
  document.head.append(preconnect, preconnectStatic, sheet);
}

export function reopenCookieChoice() {
  try {
    localStorage.removeItem(KEY);
  } catch {
    /* ignore */
  }
  window.dispatchEvent(new Event(EVENT));
}

export function CookieChoicesButton() {
  return (
    <button type="button" className={quietBtn} onClick={reopenCookieChoice}>
      Change cookie choice
    </button>
  );
}

export function CookieConsent() {
  const pathname = useRouterState({ select: (state) => state.location.pathname });
  const [choice, setChoice] = useState<string | null>("pending");
  const onCampus = pathname.startsWith("/campus");

  useEffect(() => {
    const sync = () => {
      const stored = readChoice();
      setChoice(stored);
      if (stored === "all") loadCampusFonts();
    };
    sync();
    window.addEventListener(EVENT, sync);
    return () => window.removeEventListener(EVENT, sync);
  }, []);

  if (choice === "pending" || choice) return null;

  return (
    <div
      className={`fixed inset-x-3 z-30 rounded-card border border-field bg-surface p-4 text-ink shadow-lg sm:inset-x-auto sm:right-4 sm:max-w-md ${onCampus ? "bottom-20 lg:bottom-4" : "bottom-3"}`}
      role="region"
      aria-label="Cookie consent"
    >
      <p className="font-semibold">Cookies on this device</p>
      <p className="mt-2 text-sm text-muted">
        Alma stores your campus room in this browser so you can stay signed in. That part is required. Display fonts from Google load only if you allow them. There are no ad cookies.
      </p>
      <div className="mt-4 flex flex-col gap-2 sm:flex-row">
        <button
          type="button"
          className={primaryBtn}
          onClick={() => {
            storeChoice("all");
            loadCampusFonts();
          }}
        >
          Accept
        </button>
        <button type="button" className={quietBtn} onClick={() => storeChoice("essential")}>
          Essential only
        </button>
      </div>
      <p className="mt-3 text-sm">
        <Link to="/cookies" className="font-semibold underline">
          Cookies and storage
        </Link>
      </p>
    </div>
  );
}
