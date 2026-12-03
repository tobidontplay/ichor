import { useEffect, useRef, useState, type FormEvent } from "react";
import { rite, smooth } from "../rite";
import { submitLead } from "../../lib/leads";
import { checkoutConfigured, checkoutUrl, type CommercialPath } from "../../lib/commerce";

type View = "offer" | "brief" | "sent";

const PATHS: Array<{
  id: CommercialPath;
  index: string;
  title: string;
  sub: string;
  price: string;
  description: string;
}> = [
  {
    id: "license",
    index: "01",
    title: "LICENSE",
    sub: "ICHOR",
    price: "FROM $40K",
    description: "The material, mounted for one team.",
  },
  {
    id: "commission",
    index: "02",
    title: "COMMISSION",
    sub: "A NEW WORLD",
    price: "BY SCOPE",
    description: "A complete environment shaped around your domain.",
  },
  {
    id: "retainer",
    index: "03",
    title: "RETAIN",
    sub: "THE AUTHORS",
    price: "MONTHLY",
    description: "A direct seat with the people who wrote the physics.",
  },
];

const inputClass =
  "mt-3 w-full border-0 border-b border-white/25 bg-transparent px-0 py-3 text-base tracking-[0.04em] text-white outline-none transition placeholder:text-white/25 focus:border-[#e63847]";

export function SummitCommerce() {
  const root = useRef<HTMLDivElement>(null);
  const [view, setView] = useState<View>("offer");
  const [selected, setSelected] = useState<CommercialPath>("commission");
  const [hovered, setHovered] = useState<CommercialPath | null>(null);
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState("");
  const [form, setForm] = useState({ name: "", domain: "", channel: "", desire: "" });

  useEffect(() => {
    let raf = 0;
    const tick = () => {
      raf = requestAnimationFrame(tick);
      if (!root.current) return;
      const arrival = rite.phase === "summit" ? smooth(0.94, 0.985, rite.altitude) : 0;
      root.current.style.opacity = String(arrival);
      root.current.style.pointerEvents = arrival > 0.8 ? "auto" : "none";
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
      style={{
        background:
          "radial-gradient(ellipse at 50% 58%, rgba(113,21,27,.24) 0%, rgba(4,3,5,.72) 38%, rgba(1,1,2,.97) 78%)",
        transition: "opacity 900ms ease",
      }}
    >
      <div
        className="absolute inset-0 opacity-60"
        style={{
          background:
            "linear-gradient(90deg, transparent 0%, rgba(255,255,255,.035) 50%, transparent 100%), linear-gradient(0deg, transparent 0%, rgba(214,47,61,.11) 48%, transparent 52%)",
        }}
      />
      <div className="absolute left-8 top-8 h-8 w-8 border-l border-t border-white/30 md:left-14 md:top-14" />
      <div className="absolute right-8 top-8 h-8 w-8 border-r border-t border-white/30 md:right-14 md:top-14" />
      <div className="absolute bottom-8 left-8 h-8 w-8 border-b border-l border-white/30 md:bottom-14 md:left-14" />
      <div className="absolute bottom-8 right-8 h-8 w-8 border-b border-r border-white/30 md:bottom-14 md:right-14" />
      <div className="absolute left-8 top-1/2 hidden -translate-y-1/2 -rotate-90 origin-left text-[9px] tracking-[0.55em] text-white/35 md:block md:left-14">
        APOTHEOSIS / ICHOR / 01
      </div>
      <div className="absolute right-8 top-1/2 hidden translate-y-1/2 rotate-90 origin-right text-[9px] tracking-[0.55em] text-[#e63847]/65 md:block md:right-14">
        THE FINAL FRAME
      </div>

      <div className="absolute inset-x-0 top-[14vh] text-center">
        <div className="text-[9px] tracking-[0.7em] text-[#e63847]">APOTHEOSIS LABS</div>
        <h2 className="mt-5 text-[clamp(2.4rem,7vw,7.5rem)] font-light leading-[.88] tracking-[-0.06em] text-white">
          MAKE IT REAL
        </h2>
        <div className="mx-auto mt-6 h-px w-20 bg-[#e63847]/80" />
        <p className="mx-auto mt-5 max-w-[420px] px-6 text-[10px] uppercase leading-[1.8] tracking-[0.28em] text-white/45">
          The material has reached the summit. Choose what it becomes next.
        </p>
      </div>

      {view === "offer" && (
        <div className="absolute inset-x-0 bottom-[12vh] mx-auto w-[min(1020px,calc(100vw-64px))]">
          <div className="grid border-y border-white/15 md:grid-cols-3">
            {PATHS.map((path) => {
              const active = hovered === path.id || (hovered === null && selected === path.id);
              return (
                <button
                  key={path.id}
                  type="button"
                  onMouseEnter={() => setHovered(path.id)}
                  onMouseLeave={() => setHovered(null)}
                  onFocus={() => setHovered(path.id)}
                  onBlur={() => setHovered(null)}
                  onClick={() => choose(path.id)}
                  className={`group relative min-h-[190px] border-white/15 p-6 text-left transition duration-700 md:p-8 ${path.id !== "retainer" ? "border-b md:border-b-0 md:border-r" : ""} ${active ? "bg-white/[0.07]" : "bg-transparent"}`}
                >
                  <span
                    className={`absolute left-0 top-0 h-px bg-[#e63847] transition-all duration-700 ${active ? "w-full" : "w-0"}`}
                  />
                  <div className="flex items-start justify-between">
                    <span
                      className={`text-[10px] tracking-[0.3em] transition-colors ${active ? "text-[#e63847]" : "text-white/35"}`}
                    >
                      {path.index}
                    </span>
                    <span className="text-[9px] tracking-[0.28em] text-white/35">{path.sub}</span>
                  </div>
                  <div
                    className={`mt-8 text-xl tracking-[0.18em] transition-transform duration-700 md:text-2xl ${active ? "translate-x-2 text-white" : "text-white/75"}`}
                  >
                    {path.title}
                  </div>
                  <div
                    className={`mt-4 max-w-[210px] text-[10px] uppercase leading-[1.7] tracking-[0.16em] transition-colors ${active ? "text-white/70" : "text-white/35"}`}
                  >
                    {path.description}
                  </div>
                  <div
                    className={`absolute bottom-6 text-[10px] tracking-[0.3em] transition-colors md:bottom-8 ${active ? "text-[#e63847]" : "text-white/45"}`}
                  >
                    {path.price}
                  </div>
                </button>
              );
            })}
          </div>
          <div className="mt-5 flex items-center justify-between text-[9px] uppercase tracking-[0.25em] text-white/30">
            <span>SCROLL TO RETURN</span>
            <span>SELECT AN EDITION</span>
          </div>
        </div>
      )}

      {view === "brief" && (
        <form
          onSubmit={submit}
          className="absolute inset-x-0 bottom-[9vh] mx-auto w-[min(850px,calc(100vw-64px))]"
        >
          <div className="mb-8 flex items-end justify-between border-b border-white/15 pb-5">
            <div>
              <div className="text-[9px] tracking-[0.42em] text-[#e63847]">
                {current.index} / {current.sub}
              </div>
              <h3 className="mt-3 text-3xl font-light tracking-[0.02em] text-white md:text-5xl">
                {current.title}
              </h3>
            </div>
            <button
              type="button"
              onClick={() => setView("offer")}
              className="text-[9px] tracking-[0.3em] text-white/45 transition-colors hover:text-white"
            >
              BACK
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
              THE THING TO BUILD
              <textarea
                required
                placeholder="Tell us what should move."
                value={form.desire}
                onChange={(event) => setForm({ ...form, desire: event.target.value })}
                className={`${inputClass} min-h-20 resize-none`}
              />
            </label>
          </div>
          <div className="mt-8 flex flex-wrap items-center justify-between gap-5 border-t border-white/15 pt-5">
            <div className="max-w-md text-[10px] leading-[1.7] tracking-[0.12em] text-white/40">
              {checkoutConfigured(selected)
                ? "Your brief continues to secure checkout."
                : "Qualification first. We will respond with the next frame."}
              {message && <span className="ml-2 text-[#e63847]">{message}</span>}
            </div>
            <button
              disabled={busy}
              className="border border-[#e63847] px-7 py-4 text-[10px] tracking-[0.32em] text-[#e63847] transition-all hover:bg-[#e63847] hover:text-black disabled:opacity-50"
            >
              {busy
                ? "SENDING"
                : checkoutConfigured(selected)
                  ? "CONTINUE TO CHECKOUT"
                  : "SEND THE BRIEF"}
            </button>
          </div>
        </form>
      )}

      {view === "sent" && (
        <div className="absolute inset-x-0 top-1/2 mx-auto w-[min(700px,calc(100vw-64px))] -translate-y-1/2 text-center">
          <div className="text-[9px] tracking-[0.55em] text-[#e63847]">TRANSMISSION RECEIVED</div>
          <div className="mt-7 text-4xl font-light tracking-[0.03em] text-white md:text-6xl">
            THE BRIEF IS IN MOTION.
          </div>
          <p className="mx-auto mt-6 max-w-md text-[10px] uppercase leading-[1.9] tracking-[0.25em] text-white/45">
            We will take it from here.
          </p>
        </div>
      )}
    </section>
  );
}
