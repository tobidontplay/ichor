import { useEffect, useRef, useState, type FormEvent } from "react";
import { rite, smooth } from "../rite";
import { submitLead } from "../../lib/leads";
import { checkoutConfigured, checkoutUrl, type CommercialPath } from "../../lib/commerce";

type View = "art" | "brief" | "sent";

const PATHS: Array<{ id: CommercialPath; title: string; price: string; description: string }> = [
  {
    id: "commission",
    title: "Commission a digital experience",
    price: "Starting at $15,000",
    description:
      "A digital experience, interface, or system made around the work that matters to you.",
  },
  {
    id: "license",
    title: "License the material",
    price: "From $40,000",
    description: "The Ichor material, mounted for one team and its audience.",
  },
  {
    id: "retainer",
    title: "Work with the authors",
    price: "By conversation",
    description: "A direct seat with the people who make the systems move.",
  },
];

const inputClass =
  "mt-3 w-full border-0 border-b border-white/20 bg-transparent px-0 py-3 text-base tracking-[0.02em] text-white outline-none transition placeholder:text-white/25 focus:border-[#d7a35a]";

const QUESTIONS = [
  {
    key: "desire",
    label: "WHAT SHOULD EXIST?",
    prompt: "Describe the digital experience you want to bring into the world.",
    multiline: true,
  },
  {
    key: "domain",
    label: "WHO IS IT FOR?",
    prompt: "Company, product, audience, or place.",
    multiline: false,
  },
  { key: "name", label: "WHO ARE WE SPEAKING WITH?", prompt: "Your name.", multiline: false },
  {
    key: "channel",
    label: "WHERE SHOULD WE REPLY?",
    prompt: "Your email address.",
    multiline: false,
  },
] as const;

function CommissionShape({ step }: { step: number }) {
  const rotations = [0, 92, 184, 276];
  return (
    <div className="relative mx-auto size-[min(30vw,240px)] shrink-0 md:size-[min(22vw,280px)]">
      <svg
        viewBox="0 0 240 240"
        className="absolute inset-0 size-full transition-transform duration-[1200ms] ease-[cubic-bezier(.16,1,.3,1)]"
        style={{ transform: `rotate(${rotations[step] ?? 0}deg)` }}
        aria-hidden="true"
      >
        <defs>
          <linearGradient id="commissionShape" x1="0" x2="1" y1="0" y2="1">
            <stop stopColor="#f2c47b" />
            <stop offset=".55" stopColor="#bd392b" />
            <stop offset="1" stopColor="#f5eee2" />
          </linearGradient>
        </defs>
        <circle cx="120" cy="120" r="84" fill="none" stroke="rgba(245,238,226,.16)" />
        <path
          d="M120 20 L204 120 L120 220 L36 120 Z"
          fill="none"
          stroke="url(#commissionShape)"
          strokeWidth="3"
        />
        <path
          d="M120 48 L176 120 L120 192 L64 120 Z"
          fill="rgba(224,167,88,.08)"
          stroke="#e0a758"
          strokeOpacity=".55"
        />
        <path d="M120 20 V220 M36 120 H204" stroke="#f5eee2" strokeOpacity=".22" />
        <circle cx="120" cy="120" r="8" fill="#f5eee2" />
      </svg>
      <div className="absolute inset-0 grid place-items-center text-[9px] tracking-[0.32em] text-white/45">
        {String(step + 1).padStart(2, "0")} / 04
      </div>
    </div>
  );
}

export function SummitCommerce() {
  const root = useRef<HTMLDivElement>(null);
  const artwork = useRef<HTMLDivElement>(null);
  const vein = useRef<SVGPathElement>(null);
  const wordmark = useRef<SVGGElement>(null);
  const branches = useRef<SVGGElement>(null);
  const flash = useRef<HTMLDivElement>(null);
  const copy = useRef<HTMLDivElement>(null);
  const action = useRef<HTMLButtonElement>(null);
  const [view, setView] = useState<View>("art");
  const [selected, setSelected] = useState<CommercialPath>("commission");
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState("");
  const [step, setStep] = useState(0);
  const [form, setForm] = useState({ name: "", domain: "", channel: "", desire: "" });

  useEffect(() => {
    let raf = 0;
    const tick = () => {
      raf = requestAnimationFrame(tick);
      if (!root.current) return;
      const arrival = rite.phase === "summit" ? smooth(0.94, 0.985, rite.altitude) : 0;
      root.current.style.opacity = String(arrival);
      root.current.style.pointerEvents = arrival > 0.8 ? "auto" : "none";
      if (artwork.current)
        artwork.current.style.transform = `translate3d(${rite.px * 2}px, ${rite.py * 1.5}px, 0)`;
      const launch = smooth(0.02, 0.28, arrival);
      const settle = smooth(0.28, 0.72, arrival);
      const rupture = smooth(0.08, 0.22, arrival) * (1 - smooth(0.22, 0.42, arrival));
      if (vein.current)
        vein.current.style.transform = `translate(${rite.px * 3}px, ${rite.py * 2}px) scaleX(${1 + rupture * 0.9})`;
      if (branches.current) {
        branches.current.style.opacity = String(rupture * 1.2 + settle * 0.22);
        branches.current.style.transform = `translateY(${(1 - launch) * 42}px) scale(${0.72 + launch * 0.28})`;
      }
      if (flash.current) {
        flash.current.style.opacity = String(Math.max(0, Math.min(1, rupture * 0.9)));
        flash.current.style.transform = `scale(${1 + rupture * 1.8})`;
      }
      if (wordmark.current) {
        const pulse = 1 + Math.sin(performance.now() * 0.0018) * 0.012;
        const reveal = smooth(0.2, 0.58, arrival);
        wordmark.current.style.opacity = String(reveal);
        wordmark.current.style.transform = `scale(${(0.84 + reveal * 0.16) * pulse})`;
        wordmark.current.style.transformOrigin = "600px 322px";
      }
      if (copy.current) copy.current.style.opacity = String(settle);
      if (action.current) {
        action.current.style.opacity = String(settle);
        action.current.style.transform = `translateY(${(1 - settle) * 16}px)`;
        action.current.style.pointerEvents = settle > 0.75 ? "auto" : "none";
      }
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, []);

  const choose = (path: CommercialPath) => {
    setSelected(path);
    setMessage("");
    setStep(0);
    if (path === "license" && checkoutConfigured(path)) {
      window.location.assign(checkoutUrl(path)!);
      return;
    }
    setView("brief");
  };

  const submit = async (event: FormEvent) => {
    event.preventDefault();
    if (step < QUESTIONS.length - 1) {
      setStep((value) => value + 1);
      setMessage("");
      return;
    }
    setBusy(true);
    setMessage("");
    const result = await submitLead({
      ...form,
      timestamp: Date.now(),
      altitude: rite.altitude,
      lens: rite.path ?? "summit",
    });
    if (!result.ok) {
      setMessage(
        result.reason === "not-configured"
          ? "Brief delivery is not configured on this build."
          : "The brief could not be delivered. Please try again.",
      );
      setBusy(false);
      return;
    }
    const next = checkoutUrl(selected);
    if (next) {
      window.location.assign(next);
      return;
    }
    setView("sent");
    setBusy(false);
  };

  const current = PATHS.find((path) => path.id === selected)!;

  return (
    <section
      ref={root}
      className="pointer-events-none fixed inset-0 z-30 overflow-hidden opacity-0"
      aria-live="polite"
      style={{ background: "#080604", transition: "opacity 1100ms cubic-bezier(.22,1,.36,1)" }}
    >
      <div
        className="absolute inset-0"
        style={{
          background:
            "radial-gradient(ellipse at 50% 45%, rgba(168,61,31,.18), transparent 32%), radial-gradient(ellipse at 50% 100%, rgba(212,155,76,.08), transparent 55%), #080604",
        }}
      />

      {view === "art" && (
        <div ref={artwork} className="absolute inset-0 transition-transform duration-700 ease-out">
          <svg
            viewBox="0 0 1200 700"
            className="pointer-events-none absolute left-1/2 top-1/2 h-[min(76vh,760px)] w-[min(92vw,1200px)] -translate-x-1/2 -translate-y-1/2 overflow-visible"
            aria-hidden="true"
          >
            <defs>
              <linearGradient id="summitPlate" x1="0" x2="1" y1="0" y2="1">
                <stop stopColor="#fff1cf" stopOpacity=".98" />
                <stop offset=".42" stopColor="#d89a4b" stopOpacity=".94" />
                <stop offset="1" stopColor="#6d261c" stopOpacity=".98" />
              </linearGradient>
              <linearGradient id="summitEdge" x1="0" x2="1">
                <stop stopColor="#bd392b" />
                <stop offset=".5" stopColor="#f5eee2" />
                <stop offset="1" stopColor="#bd392b" />
              </linearGradient>
              <linearGradient id="veinLine" x1="0" x2="1" y1="1" y2="0">
                <stop stopColor="#bd392b" stopOpacity="0" />
                <stop offset=".35" stopColor="#bd392b" stopOpacity=".8" />
                <stop offset=".7" stopColor="#e0a758" />
                <stop offset="1" stopColor="#bd392b" stopOpacity="0" />
              </linearGradient>
              <filter id="veinGlow">
                <feGaussianBlur stdDeviation="5" />
              </filter>
            </defs>
            <rect
              x="130"
              y="166"
              width="940"
              height="368"
              rx="4"
              fill="url(#summitPlate)"
              opacity=".14"
            />
            <rect
              x="148"
              y="184"
              width="904"
              height="332"
              rx="2"
              fill="#0c0907"
              stroke="url(#summitEdge)"
              strokeOpacity=".66"
              strokeWidth="2"
            />
            <path d="M178 228 H1022 M178 472 H1022" stroke="#f5eee2" strokeOpacity=".14" />
            <path d="M202 250 H998 M202 450 H998" stroke="#e0a758" strokeOpacity=".18" />
            <text
              x="178"
              y="220"
              fill="#f5eee2"
              fillOpacity=".55"
              fontFamily="Arial, Helvetica, sans-serif"
              fontSize="11"
              letterSpacing="4"
            >
              APOTHEOSIS LABS / COMMISSIONING INSTRUMENT
            </text>
            <text
              x="1022"
              y="220"
              textAnchor="end"
              fill="#f5eee2"
              fillOpacity=".55"
              fontFamily="Arial, Helvetica, sans-serif"
              fontSize="11"
              letterSpacing="4"
            >
              01 / 01
            </text>
            <path
              d="M600 700 C600 615 552 558 584 486 C613 420 598 371 600 320 C602 278 527 249 424 260 C300 273 180 257 42 196"
              fill="none"
              stroke="#e0a758"
              strokeOpacity=".26"
              strokeWidth="26"
              filter="url(#veinGlow)"
            />
            <path
              ref={vein}
              d="M600 700 C600 615 552 558 584 486 C613 420 598 371 600 320 C602 278 527 249 424 260 C300 273 180 257 42 196"
              fill="none"
              stroke="#e0a758"
              strokeWidth="4"
              strokeLinecap="round"
            />
            <g ref={branches} fill="none" strokeLinecap="round" strokeLinejoin="round">
              <path
                d="M600 320 C548 264 466 224 362 210 C278 200 192 214 104 168"
                stroke="#e0a758"
                strokeWidth="2.5"
              />
              <path
                d="M600 320 C646 258 720 220 824 208 C930 196 1024 214 1116 166"
                stroke="#bd392b"
                strokeWidth="2.2"
              />
              <path d="M600 320 C520 300 430 292 310 294" stroke="#f0bd75" strokeWidth="2" />
              <path d="M600 320 C680 300 770 292 890 294" stroke="#f0bd75" strokeWidth="2" />
            </g>
            <path
              d="M600 320 C600 302 600 286 600 268"
              fill="none"
              stroke="#f0bd75"
              strokeWidth="2"
              strokeLinecap="round"
            />
            <circle cx="600" cy="320" r="5" fill="#f0bd75" />
            <g ref={wordmark} aria-label="Apotheosis Labs">
              <text
                x="600"
                y="300"
                textAnchor="middle"
                fill="none"
                stroke="#f0bd75"
                strokeOpacity=".32"
                strokeWidth="12"
                filter="url(#veinGlow)"
                fontFamily="Arial, Helvetica, sans-serif"
                fontSize="138"
                fontWeight="700"
                letterSpacing="-7"
              >
                APOTHEOSIS
              </text>
              <text
                x="600"
                y="300"
                textAnchor="middle"
                fill="#f5eee2"
                stroke="#e0a758"
                strokeWidth="2.5"
                paintOrder="stroke"
                fontFamily="Arial, Helvetica, sans-serif"
                fontSize="138"
                fontWeight="700"
                letterSpacing="-7"
              >
                APOTHEOSIS
              </text>
              <text
                x="600"
                y="374"
                textAnchor="middle"
                fill="#e0a758"
                stroke="#f0bd75"
                strokeWidth="1"
                paintOrder="stroke"
                fontFamily="Arial, Helvetica, sans-serif"
                fontSize="66"
                fontWeight="300"
                letterSpacing="25"
              >
                LABS
              </text>
            </g>
            <text
              x="178"
              y="492"
              fill="#f5eee2"
              fillOpacity=".6"
              fontFamily="Arial, Helvetica, sans-serif"
              fontSize="10"
              letterSpacing="3"
            >
              DIGITAL EXPERIENCES / INTERFACES / SYSTEMS
            </text>
            <text
              x="1022"
              y="492"
              textAnchor="end"
              fill="#f0bd75"
              fillOpacity=".8"
              fontFamily="Arial, Helvetica, sans-serif"
              fontSize="10"
              letterSpacing="3"
            >
              STARTING AT $15,000
            </text>
          </svg>
          <div
            ref={flash}
            className="pointer-events-none absolute left-1/2 top-1/2 size-[18vmin] -translate-x-1/2 -translate-y-1/2 rounded-full bg-[#fff1cf] blur-3xl"
            style={{ opacity: 0, mixBlendMode: "screen" }}
          />
          <div
            ref={copy}
            className="absolute left-1/2 top-[calc(50%+184px)] w-[min(760px,92vw)] -translate-x-1/2 -translate-y-1/2 text-center"
            style={{ opacity: 0 }}
          >
            <p className="font-sans text-[clamp(14px,1.25vw,19px)] leading-relaxed tracking-[0.02em] text-white/70">
              Apotheosis Labs designs and builds digital experiences, interfaces, and systems.
            </p>
          </div>
          <div className="absolute left-1/2 top-[calc(50%+252px)] w-[min(1080px,92vw)] -translate-x-1/2 -translate-y-1/2 text-center">
            <button
              ref={action}
              type="button"
              onClick={() => choose("commission")}
              className="group mt-9 inline-flex items-center gap-4 border-b border-[#e4aa61]/70 pb-3 font-sans text-[10px] tracking-[0.34em] text-[#f0c27d] transition-colors hover:border-[#f0c27d] hover:text-white"
            >
              COMMISSION A DIGITAL EXPERIENCE — FROM $15,000{" "}
              <span className="text-base transition-transform duration-500 group-hover:translate-x-1">
                →
              </span>
            </button>
          </div>
          <div className="absolute bottom-[7vh] left-1/2 -translate-x-1/2 font-sans text-[9px] tracking-[0.3em] text-white/30">
            SCROLL TO RETURN
          </div>
        </div>
      )}

      {view === "brief" && (
        <form
          onSubmit={submit}
          className="absolute left-1/2 top-1/2 flex w-[min(980px,calc(100vw-48px))] -translate-x-1/2 -translate-y-1/2 flex-col gap-10 md:flex-row md:items-center md:gap-20"
        >
          <CommissionShape step={step} />
          <div className="min-w-0 flex-1">
            <div className="mb-9 flex items-end justify-between border-b border-white/15 pb-5">
              <div>
                <div className="text-[9px] tracking-[0.42em] text-[#e4aa61]">
                  APOTHEOSIS LABS / COMMISSION
                </div>
                <h3 className="mt-4 font-serif text-4xl text-[#f5eee2] md:text-6xl">
                  Commission a digital experience.
                </h3>
                <p className="mt-4 max-w-md text-sm leading-relaxed text-white/55">
                  {current.description}
                </p>
                <div className="mt-4 text-[10px] uppercase tracking-[0.25em] text-[#bd392b]">
                  {current.price}
                </div>
              </div>
              <button
                type="button"
                onClick={() => setView("art")}
                className="mb-1 text-[9px] tracking-[0.3em] text-white/40 transition-colors hover:text-white"
              >
                RETURN
              </button>
            </div>
            <label className="block text-[10px] tracking-[0.28em] text-white/55">
              <span>{QUESTIONS[step]!.label}</span>
              {QUESTIONS[step]!.multiline ? (
                <textarea
                  required
                  autoFocus
                  placeholder={QUESTIONS[step]!.prompt}
                  value={form[QUESTIONS[step]!.key]}
                  onChange={(event) =>
                    setForm({ ...form, [QUESTIONS[step]!.key]: event.target.value })
                  }
                  className={`${inputClass} min-h-28 resize-none text-lg md:text-2xl`}
                />
              ) : (
                <input
                  required
                  autoFocus
                  type={QUESTIONS[step]!.key === "channel" ? "email" : "text"}
                  placeholder={QUESTIONS[step]!.prompt}
                  value={form[QUESTIONS[step]!.key]}
                  onChange={(event) =>
                    setForm({ ...form, [QUESTIONS[step]!.key]: event.target.value })
                  }
                  className={`${inputClass} text-lg md:text-2xl`}
                />
              )}
            </label>
            <div className="mt-8 flex flex-wrap items-center justify-between gap-5 border-t border-white/15 pt-5">
              <div className="max-w-md text-[10px] leading-[1.7] tracking-[0.08em] text-white/40">
                QUESTION {String(step + 1).padStart(2, "0")} / 04 · STARTING AT $15,000
                {checkoutConfigured(selected)
                  ? "Your brief continues to secure checkout."
                  : "Your answers shape the next frame."}
                {message && <span className="ml-2 text-[#bd392b]">{message}</span>}
              </div>
              <button
                disabled={busy}
                className="border border-[#e4aa61] px-7 py-4 text-[10px] tracking-[0.32em] text-[#f0c27d] transition-all hover:bg-[#e4aa61] hover:text-[#160a05] disabled:opacity-50"
              >
                {busy
                  ? "SENDING"
                  : step < QUESTIONS.length - 1
                    ? "NEXT QUESTION →"
                    : checkoutConfigured(selected)
                      ? "CONTINUE TO CHECKOUT"
                      : "SEND THE BRIEF"}
              </button>
            </div>
          </div>
        </form>
      )}
      {view === "sent" && (
        <div className="absolute left-1/2 top-1/2 w-[min(700px,calc(100vw-48px))] -translate-x-1/2 -translate-y-1/2 text-center">
          <div className="text-[9px] tracking-[0.55em] text-[#e4aa61]">SIGNAL RECEIVED</div>
          <div className="mt-7 font-serif text-5xl text-[#f5eee2] md:text-7xl">
            The next frame is in motion.
          </div>
          <p className="mx-auto mt-6 max-w-md text-sm leading-relaxed text-white/45">
            We will take the next frame from here.
          </p>
        </div>
      )}
    </section>
  );
}
