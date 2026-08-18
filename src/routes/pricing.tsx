import { createFileRoute, Link } from "@tanstack/react-router";
import { CommercialShell } from "../components/site/CommercialShell";

const TITLE = "Pricing | Apotheosis Labs";
const DESCRIPTION =
  "Two capabilities, three paths: license the framework, commission an environment, or retain the authors. Each engagement begins inside the story.";

export const Route = createFileRoute("/pricing")({
  head: () => ({
    meta: [
      { title: TITLE },
      { name: "description", content: DESCRIPTION },
      { property: "og:title", content: TITLE },
      { property: "og:description", content: DESCRIPTION },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: Pricing,
});

const TIERS = [
  {
    key: "license",
    name: "LICENSE",
    unit: "ICHOR + TOMOGRAPHY RADAR",
    price: "FROM $40K",
    term: "PER ENGAGEMENT",
    line: "Both capabilities, source and all: the substance and the scan engine, mounted for one team.",
    includes: [
      "ICHOR + TOMOGRAPHY RADAR, FULLY MOUNTED",
      "PRODUCT / INTERFACE / TERRAIN MORPHS ENABLED",
      "THE PRODUCT SCAN LENS AND THE SPATIAL LENSES",
      "DOCUMENTATION OF THE PHYSICS",
      "THE BRIEF CAPTURE WIRED",
    ],
    cta: "LICENSE ICHOR",
  },
  {
    key: "commission",
    name: "COMMISSION",
    unit: "A BUILD FOR YOUR DOMAIN",
    price: "BY SCOPE",
    term: "QUOTED AFTER THE RITE",
    line: "A complete environment shaped around your data: Ichor bodies for your product, radar lenses named for your field, one shaft from void to afterimage.",
    includes: [
      "CAPABILITIES REAUTHORED FOR YOUR DATA",
      "NEW RADAR LENSES NAMED FOR YOUR DOMAIN",
      "THE SHADERS TUNED TO YOUR FIELD",
      "A FULL RITE FROM VOID TO AFTERIMAGE",
      "ONGOING RESKIN AS THE DOMAIN MOVES",
    ],
    cta: "BOOK A BUILD",
  },
  {
    key: "direct",
    name: "DIRECT",
    unit: "THE AUTHORS",
    price: "RETAINED",
    term: "MONTHLY SEAT",
    line: "A retained seat with the people who wrote the physics. The story stays live, and so do they.",
    includes: [
      "DIRECT CHANNEL TO THE BUILDERS",
      "THE ORGANISM WATCHED AND KEPT",
      "NEW ENVIRONMENTS ON DEMAND",
      "PRIORITY THROUGH EVERY HORIZON",
    ],
    cta: "CONTACT THE AUTHORS",
  },
];

function Pricing() {
  return (
    <CommercialShell
      title="THREE PATHS"
      lede="The organism is the same for everyone: one shaft, two capabilities, one brief. The paths differ in how much of it becomes yours."
    >
      <div className="grid gap-5 lg:grid-cols-3">
        {TIERS.map((t, i) => (
          <article
            key={t.key}
            className={`relative flex flex-col border p-6 backdrop-blur-md ${
              i === 1
                ? "border-[color-mix(in_oklab,var(--ichor)_60%,transparent)] bg-[color-mix(in_oklab,var(--ichor)_6%,transparent)]"
                : "border-[color-mix(in_oklab,var(--ichor)_24%,transparent)] bg-[color-mix(in_oklab,var(--void)_72%,transparent)]"
            }`}
          >
            <div className="flex items-baseline justify-between">
              <span className="text-[9px] tracking-[0.3em] text-cyan-300/70">
                PATH {String(i + 1).padStart(2, "0")}
              </span>
              <span className="text-[9px] tracking-[0.3em] text-ichor/70">{t.unit}</span>
            </div>
            <h2 className="ichor-text mt-3 text-xl font-light tracking-[0.1em]">{t.name}</h2>
            <p className="mt-3 text-[11px] leading-relaxed tracking-[0.14em] text-instrument/70">
              {t.line}
            </p>
            <div className="mt-5 border-y border-[color-mix(in_oklab,var(--ichor)_25%,transparent)] py-4">
              <div className="text-2xl font-light tracking-[0.08em] text-ichor">{t.price}</div>
              <div className="mt-1 text-[9px] tracking-[0.26em] text-instrument/45">{t.term}</div>
            </div>
            <ul className="mt-5 flex flex-1 flex-col gap-2">
              {t.includes.map((item) => (
                <li
                  key={item}
                  className="flex items-baseline gap-2 text-[9px] tracking-[0.18em] text-instrument/70"
                >
                  <span className="text-ichor/70">&#8227;</span>
                  {item}
                </li>
              ))}
            </ul>
            <Link
              to="/"
              className="mt-6 block border border-ichor/50 px-5 py-3 text-center text-[10px] tracking-[0.32em] text-ichor transition-colors hover:bg-ichor/10"
            >
              {t.cta}
            </Link>
          </article>
        ))}
      </div>

      <p className="mt-12 max-w-2xl text-[11px] leading-relaxed tracking-[0.18em] text-instrument/60">
        Every path begins the same way: inside the story, at the Forge, with the brief. Name the
        domain, name the result, name the channel. The rest is built around what you make
        undeniable.
      </p>
    </CommercialShell>
  );
}
