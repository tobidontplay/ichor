import { createFileRoute, Link } from "@tanstack/react-router";
import { CommercialShell } from "../components/site/CommercialShell";
import { ENGINES } from "../experience/engines";

const TITLE = "Services | Apotheosis Labs";
const DESCRIPTION =
  "Two capabilities: Ichor, a material that starts as liquid gold and adopts any form, and Tomography Radar, a scan engine that slices any subject at any depth. Commissioned environments for high stakes systems.";

export const Route = createFileRoute("/services")({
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
  component: Services,
});

/** one grounded case per capability, the same context the reveals carry */
const CASES: Record<string, string> = {
  ichor:
    "CASE / FOOTWEAR. A brand showed an unreleased sole construction before a single prototype was cut. The silhouette is Ichor; the layers inside are the radar's read.",
  radar:
    "CASE / LUXURY OBJECTS. A house mapped the internals of a sealed case without opening it. Outer material, stitching, hardware, all on the scan plane.",
};

function Services() {
  return (
    <CommercialShell
      title="THE TWO CAPABILITIES"
      lede="One material, one instrument. Ichor starts as liquid gold and changes color and form to fit the job. Tomography Radar slices any subject at any depth. The environments are not dashboards; they are physics."
    >
      <div className="grid gap-5 md:grid-cols-2">
        {ENGINES.map((e) => (
          <article
            key={e.id}
            className="relative flex flex-col border border-[color-mix(in_oklab,var(--ichor)_22%,transparent)] bg-[color-mix(in_oklab,var(--void)_72%,transparent)] p-6 backdrop-blur-md transition-colors hover:border-[color-mix(in_oklab,var(--ichor)_55%,transparent)]"
          >
            <div className="flex items-baseline justify-between">
              <span className="text-[9px] tracking-[0.3em] text-cyan-300/70">
                {e.index} / CAPABILITY
              </span>
              <span className="text-[9px] tracking-[0.3em] text-cyan-300/70">{e.domain}</span>
            </div>
            <h2 className="ichor-text mt-3 text-xl font-light tracking-[0.08em]">{e.name}</h2>
            <p className="mt-3 text-[11px] leading-relaxed tracking-[0.14em] text-instrument/70">
              {e.brief}
            </p>
            <div className="mt-4 flex flex-wrap gap-2">
              {e.lenses.map((l) => (
                <span
                  key={l}
                  className="border border-[color-mix(in_oklab,var(--ichor)_30%,transparent)] px-2 py-1 text-[8px] tracking-[0.24em] text-ichor/80"
                >
                  {l}
                </span>
              ))}
            </div>
            <div className="mt-5 h-px w-full bg-[color-mix(in_oklab,var(--ichor)_20%,transparent)]" />
            <p className="mt-3 text-[9px] leading-relaxed tracking-[0.2em] text-instrument/45">
              READ / {e.read}
            </p>
            <p className="mt-4 border-l border-instrument/25 pl-3 text-[9px] leading-relaxed tracking-[0.16em] text-instrument/50">
              {CASES[e.id]}
            </p>
          </article>
        ))}
      </div>

      <div className="mt-10 border border-[color-mix(in_oklab,var(--ichor)_35%,transparent)] bg-[color-mix(in_oklab,var(--ichor)_4%,transparent)] p-6">
        <div className="text-[9px] tracking-[0.3em] text-cyan-300/70">THE PAIR</div>
        <h2 className="ichor-text mt-3 text-lg font-light tracking-[0.08em]">
          PAIR ICHOR WITH TOMOGRAPHY RADAR FOR LAYERED PRODUCT INSPECTION.
        </h2>
        <p className="mt-3 max-w-2xl text-[11px] leading-relaxed tracking-[0.18em] text-instrument/70">
          Book a build and the two arrive as one environment: the body you commission, and the
          instrument that reads it. Product, interface and terrain morphs on one side; product scan
          and spatial analysis on the other.
        </p>
      </div>

      <div className="mt-12 flex flex-col items-start gap-4">
        <p className="max-w-xl text-[11px] leading-relaxed tracking-[0.18em] text-instrument/70">
          Every engagement begins inside the story. You walk the shaft, pass the reveals, and play
          with both capabilities in the Forge before you submit the brief. Nothing is described to
          you; it is built and shown.
        </p>
        <div className="flex flex-wrap gap-3">
          <Link
            to="/"
            className="border border-ichor/50 px-6 py-3 text-[10px] tracking-[0.34em] text-ichor transition-colors hover:bg-ichor/10"
          >
            ENTER THE FINAL STORY
          </Link>
          <Link
            to="/pricing"
            className="border border-instrument/30 px-6 py-3 text-[10px] tracking-[0.34em] text-instrument/80 transition-colors hover:border-ichor hover:text-ichor"
          >
            LICENSE ICHOR
          </Link>
        </div>
      </div>
    </CommercialShell>
  );
}
