import { useEffect, useRef, useState, type FormEvent } from "react";
import { rite, smooth } from "../rite";
import { submitLead } from "../../lib/leads";
import { checkoutConfigured, checkoutUrl, type CommercialPath } from "../../lib/commerce";

type View = "art" | "brief" | "sent";

const PATHS: Array<{ id: CommercialPath; title: string; price: string; description: string }> = [
  {
    id: "commission",
    title: "Commission a world",
    price: "Starting at $15,000",
    description: "A living interface, made around the work that matters to you.",
  },
  {
    id: "license",
    title: "License the material",
    price: "From $40,000",
    description: "The Ichor material, mounted for one team and its audience.",
  },
  {
    id: "retainer",
    title: "Work with the lab",
    price: "By conversation",
    description: "A direct seat with the people who make the systems move.",
  },
];

const inputClass =
  "mt-3 w-full border-0 border-b border-white/20 bg-transparent px-0 py-3 text-base tracking-[0.02em] text-white outline-none transition placeholder:text-white/25 focus:border-[#d7a35a]";

export function SummitCommerce() {
  const root = useRef<HTMLDivElement>(null);
  const artwork = useRef<HTMLDivElement>(null);
  const halo = useRef<SVGCircleElement>(null);
  const orbit = useRef<SVGEllipseElement>(null);
  const [view, setView] = useState<View>("art");
  const [selected, setSelected] = useState<CommercialPath>("commission");
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState("");
  const [form, setForm] = useState({ name: "", domain: "", channel: "", desire: "" });

  useEffect(() => {
    let raf = 0;
    const tick = (now: number) => {
      raf = requestAnimationFrame(tick);
      if (!root.current) return;
      const arrival = rite.phase === "summit" ? smooth(0.94, 0.985, rite.altitude) : 0;
      root.current.style.opacity = String(arrival);
      root.current.style.pointerEvents = arrival > 0.8 ? "auto" : "none";
      const pulse = 1 + Math.sin(now * 0.0012) * 0.035;
      const drift = Math.sin(now * 0.00032) * 4 + rite.px * 7;
      if (artwork.current)
        artwork.current.style.transform = `translate3d(${rite.px * 4}px, ${rite.py * 3}px, 0)`;
      if (halo.current) {
        halo.current.setAttribute("r", String(148 * pulse + rite.py * 3));
        halo.current.style.opacity = String(0.45 + pulse * 0.18);
      }
      if (orbit.current) orbit.current.style.transform = `rotate(${drift}deg) scale(${pulse})`;
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, []);

  const choose = (path: CommercialPath) => {
    setSelected(path);
    setMessage("");
    if (path === "license" && checkoutConfigured(path)) {
      window.location.assign(checkoutUrl(path)!);
      return;
    }
    setView("brief");
  };

  const submit = async (event: FormEvent) => {
    event.preventDefault();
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
            "radial-gradient(circle at 51% 49%, rgba(158,46,29,.24), transparent 25%), radial-gradient(circle at 50% 50%, rgba(221,160,73,.08), transparent 55%), linear-gradient(112deg, #050403 0%, #130907 48%, #050403 100%)",
        }}
      />
      <div className="absolute inset-0 opacity-25 [background-image:linear-gradient(rgba(255,255,255,.06)_1px,transparent_1px),linear-gradient(90deg,rgba(255,255,255,.06)_1px,transparent_1px)] [background-size:72px_72px] [mask-image:radial-gradient(circle_at_center,black,transparent_68%)]" />

      {view === "art" && (
        <div ref={artwork} className="absolute inset-0 transition-transform duration-700 ease-out">
          <div className="absolute left-[7vw] top-[8vh] text-[10px] tracking-[0.42em] text-white/45">
            APOTHEOSIS LABS
          </div>
          <div className="absolute right-[7vw] top-[8vh] text-right text-[9px] uppercase leading-[1.8] tracking-[0.3em] text-white/35">
            A living material
            <br />
            for impossible work
          </div>
          <svg
            viewBox="0 0 760 760"
            className="pointer-events-none absolute left-1/2 top-1/2 h-[min(78vw,78vh)] w-[min(78vw,78vh)] -translate-x-1/2 -translate-y-1/2 overflow-visible"
            aria-hidden="true"
          >
            <defs>
              <radialGradient id="labGlow">
                <stop offset="0" stopColor="#e7ae61" stopOpacity=".35" />
                <stop offset=".45" stopColor="#9c3124" stopOpacity=".1" />
                <stop offset="1" stopColor="#050403" stopOpacity="0" />
              </radialGradient>
              <linearGradient id="labLine" x1="0" x2="1" y1="0" y2="1">
                <stop stopColor="#e9bc78" stopOpacity="0" />
                <stop offset=".5" stopColor="#e9bc78" stopOpacity=".9" />
                <stop offset="1" stopColor="#bd392b" stopOpacity="0" />
              </linearGradient>
              <filter id="softGlow">
                <feGaussianBlur stdDeviation="8" />
              </filter>
            </defs>
            <circle cx="380" cy="380" r="270" fill="url(#labGlow)" filter="url(#softGlow)" />
            <circle
              ref={halo}
              cx="380"
              cy="380"
              r="148"
              fill="none"
              stroke="#e7ae61"
              strokeOpacity=".25"
              strokeWidth="1"
            />
            <ellipse
              ref={orbit}
              cx="380"
              cy="380"
              rx="250"
              ry="92"
              fill="none"
              stroke="url(#labLine)"
              strokeWidth="1.4"
            />
            <ellipse
              cx="380"
              cy="380"
              rx="210"
              ry="210"
              fill="none"
              stroke="#e7ae61"
              strokeOpacity=".12"
              strokeWidth="1"
              strokeDasharray="2 15"
            />
            <path
              d="M96 392 C190 226 278 520 382 350 S572 214 670 376"
              fill="none"
              stroke="url(#labLine)"
              strokeWidth="2"
              strokeLinecap="round"
            />
            <path
              d="M118 447 C230 540 292 270 390 407 S548 470 646 295"
              fill="none"
              stroke="#bd392b"
              strokeOpacity=".46"
              strokeWidth="1"
            />
            <circle cx="380" cy="380" r="4" fill="#f0bd75" />
            <circle cx="380" cy="380" r="12" fill="none" stroke="#f0bd75" strokeOpacity=".35" />
          </svg>
          <div className="absolute left-1/2 top-1/2 w-[min(900px,86vw)] -translate-x-1/2 -translate-y-1/2 text-center">
            <div className="text-[10px] tracking-[0.68em] text-[#e4aa61]">THE APOTHEOSIS LAB</div>
            <h2 className="mt-5 font-serif text-[clamp(4rem,13vw,12rem)] font-normal leading-[.78] tracking-[-0.09em] text-[#f5eee2]">
              Apotheosis
            </h2>
            <div className="mt-6 text-[clamp(.7rem,1.4vw,1rem)] uppercase tracking-[0.42em] text-white/50">
              Form follows feeling
            </div>
            <button
              type="button"
              onClick={() => choose("commission")}
              className="group mt-12 inline-flex items-center gap-5 border border-[#e4aa61]/55 px-7 py-4 text-[10px] tracking-[0.34em] text-[#f0c27d] transition-all duration-500 hover:border-[#f0c27d] hover:bg-[#f0c27d] hover:text-[#160a05]"
            >
              PERFORM IN THE LAB{" "}
              <span className="text-base transition-transform duration-500 group-hover:translate-x-1">
                →
              </span>
            </button>
          </div>
          <div className="absolute bottom-[7vh] left-[7vw] max-w-[230px] text-[10px] uppercase leading-[1.9] tracking-[0.2em] text-white/35">
            Ichor is not a product.
            <br />
            It is the beginning of one.
          </div>
          <div className="absolute bottom-[7vh] right-[7vw] text-right text-[9px] leading-[1.9] tracking-[0.23em] text-white/35">
            SCROLL TO REVERSE
            <br />
            <span className="text-[#bd392b]">01 / 01</span>
          </div>
        </div>
      )}

      {view === "brief" && (
        <form
          onSubmit={submit}
          className="absolute left-1/2 top-1/2 w-[min(680px,calc(100vw-48px))] -translate-x-1/2 -translate-y-1/2"
        >
          <div className="mb-9 flex items-end justify-between border-b border-white/15 pb-5">
            <div>
              <div className="text-[9px] tracking-[0.42em] text-[#e4aa61]">
                THE COMMISSIONING ROOM
              </div>
              <h3 className="mt-4 font-serif text-4xl text-[#f5eee2] md:text-6xl">
                Begin a world.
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
          <div className="grid gap-x-10 gap-y-6 md:grid-cols-2">
            {(
              [
                ["name", "YOUR NAME", "Who are we speaking with?"],
                ["domain", "DOMAIN / COMPANY", "Where should the material land?"],
                ["channel", "EMAIL", "Where should the next frame arrive?"],
              ] as const
            ).map(([key, label, placeholder]) => (
              <label key={key} className="text-[9px] tracking-[0.25em] text-white/45">
                {label}
                <input
                  required
                  placeholder={placeholder}
                  value={form[key]}
                  onChange={(event) => setForm({ ...form, [key]: event.target.value })}
                  className={inputClass}
                />
              </label>
            ))}
            <label className="text-[9px] tracking-[0.25em] text-white/45 md:col-span-2">
              WHAT SHOULD MOVE?
              <textarea
                required
                placeholder="Tell us what should exist on the other side."
                value={form.desire}
                onChange={(event) => setForm({ ...form, desire: event.target.value })}
                className={`${inputClass} min-h-20 resize-none`}
              />
            </label>
          </div>
          <div className="mt-8 flex flex-wrap items-center justify-between gap-5 border-t border-white/15 pt-5">
            <div className="max-w-md text-[10px] leading-[1.7] tracking-[0.08em] text-white/40">
              {checkoutConfigured(selected)
                ? "Your brief continues to secure checkout."
                : "Leave the first signal. The lab will respond."}
              {message && <span className="ml-2 text-[#bd392b]">{message}</span>}
            </div>
            <button
              disabled={busy}
              className="border border-[#e4aa61] px-7 py-4 text-[10px] tracking-[0.32em] text-[#f0c27d] transition-all hover:bg-[#e4aa61] hover:text-[#160a05] disabled:opacity-50"
            >
              {busy
                ? "SENDING"
                : checkoutConfigured(selected)
                  ? "CONTINUE TO CHECKOUT"
                  : "SEND THE SIGNAL"}
            </button>
          </div>
        </form>
      )}
      {view === "sent" && (
        <div className="absolute left-1/2 top-1/2 w-[min(700px,calc(100vw-48px))] -translate-x-1/2 -translate-y-1/2 text-center">
          <div className="text-[9px] tracking-[0.55em] text-[#e4aa61]">SIGNAL RECEIVED</div>
          <div className="mt-7 font-serif text-5xl text-[#f5eee2] md:text-7xl">
            The lab is listening.
          </div>
          <p className="mx-auto mt-6 max-w-md text-sm leading-relaxed text-white/45">
            We will take the next frame from here.
          </p>
        </div>
      )}
    </section>
  );
}
