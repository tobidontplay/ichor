import { lazy, Suspense, useEffect } from "react";
import { ClientOnly, createFileRoute } from "@tanstack/react-router";
import { STRINGS } from "../experience/core/strings";

// The WebGL organism is browser only: the module itself must never reach SSR.
const GoldenRite = lazy(() => import("../experience/GoldenRite"));

const TITLE = STRINGS.meta.title;
const DESCRIPTION = STRINGS.meta.description;

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: TITLE },
      { name: "description", content: DESCRIPTION },
      { property: "og:title", content: TITLE },
      { property: "og:description", content: DESCRIPTION },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
      { name: "theme-color", content: "#020204" },
    ],
  }),
  component: Index,
});

function Index() {
  useEffect(() => {
    const root = document.documentElement;
    root.classList.add("rite");
    return () => root.classList.remove("rite");
  }, []);

  return (
    <main className="fixed inset-0 bg-void text-instrument">
      <h1 className="sr-only">{TITLE}</h1>
      <ClientOnly fallback={<Void />}>
        <Suspense fallback={<Void />}>
          <GoldenRite />
        </Suspense>
      </ClientOnly>
    </main>
  );
}

// The void is the fallback. There is no loading screen in this rite.
function Void() {
  return <div className="fixed inset-0 bg-void" />;
}
