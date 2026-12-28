import type { ReactNode } from "react";
import { PublicFrame } from "@/components/alma/chrome";

export function LegalDoc({
  kicker,
  title,
  children,
}: {
  kicker: string;
  title: string;
  children: ReactNode;
}) {
  return (
    <PublicFrame>
      <article className="mx-auto grid max-w-3xl gap-6 px-4 py-10 sm:px-6">
        <header>
          <p className="text-sm font-semibold uppercase tracking-wide text-clay">{kicker}</p>
          <h1 className="mt-2 text-4xl">{title}</h1>
          <p className="mt-2 text-sm text-muted">Last updated 28 December 2026.</p>
        </header>
        <div className="grid gap-6 text-base [&_h2]:font-display [&_h2]:text-2xl [&_h2]:text-ink [&_li]:ml-5 [&_li]:list-disc [&_p]:text-muted [&_ul]:grid [&_ul]:gap-2 [&_ul]:text-muted">
          {children}
        </div>
      </article>
    </PublicFrame>
  );
}
