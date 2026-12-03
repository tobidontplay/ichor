import { useEffect, useRef, useState, type FormEvent } from "react";
import { rite, smooth } from "../rite";
import { submitLead } from "../../lib/leads";
import { checkoutConfigured, checkoutUrl, type CommercialPath } from "../../lib/commerce";

type View = "offer" | "brief" | "sent";

const PATHS: Array<{
  id: CommercialPath;
  title: string;
  sub: string;
  price: string;
  description: string;
}> = [
  {
    id: "license",
    title: "LICENSE",
    sub: "ICHOR",
    price: "FROM $40K",
    description: "The material, mounted for one team.",
  },
  {
    id: "commission",
    title: "COMMISSION",
    sub: "A NEW WORLD",
    price: "BY SCOPE",
    description: "A complete environment shaped around your domain.",
  },
  {
    id: "retainer",
    title: "RETAIN",
    sub: "THE AUTHORS",
    price: "MONTHLY",
    description: "A direct seat with the people who wrote the physics.",
  },
];

export function SummitCommerce() {
  const root = useRef<HTMLDivElement>(null);
  const [view, setView] = useState<View>("offer");
  const [selected, setSelected] = useState<CommercialPath>("commission");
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
      root.current.style.transform = `translateY(${(1 - arrival) * 18}px)`;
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
      className="pointer-events-none fixed inset-x-0 bottom-10 z-30 mx-auto w-[min(900px,calc(100vw-40px))] opacity-0"
      aria-live="polite"
    >
      <div className="summit-frame border border-[#d62f3d]/45 bg-black/75 p-5 shadow-[0_0_60px_rgba(0,0,0,0.8)] backdrop-blur-xl md:p-8">
        <div className="flex items-start justify-between gap-6 border-b border-white/10 pb-5">
          <div>
            <div className="text-[10px] tracking-[0.42em] text-[#d62f3d]">APOTHEOSIS LABS</div>
            <h2 className="mt-3 text-2xl font-light tracking-[0.08em] text-white md:text-4xl">
              MAKE IT REAL
            </h2>
          </div>
          <div className="max-w-[230px] text-right text-[10px] uppercase leading-relaxed tracking-[0.18em] text-white/45">
            The material is ready for a domain.
          </div>
        </div>

        {view === "offer" && (
          <div className="mt-6 grid gap-3 md:grid-cols-3">
            {PATHS.map((path) => (
              <button
                key={path.id}
                type="button"
                onClick={() => choose(path.id)}
                className={`group min-h-40 border p-5 text-left transition duration-500 hover:-translate-y-1 hover:border-[#d62f3d] ${selected === path.id ? "border-[#d62f3d]/80 bg-[#d62f3d]/10" : "border-white/15 bg-white/[0.03]"}`}
              >
                <div className="text-[9px] tracking-[0.32em] text-[#d62f3d]">{path.sub}</div>
                <div className="mt-4 text-lg tracking-[0.14em] text-white">{path.title}</div>
                <div className="mt-3 text-[10px] uppercase leading-relaxed tracking-[0.16em] text-white/55">
                  {path.description}
                </div>
                <div className="mt-5 text-[10px] tracking-[0.25em] text-white/80">{path.price}</div>
              </button>
            ))}
          </div>
        )}

        {view === "brief" && (
          <form onSubmit={submit} className="mt-6 grid gap-4 md:grid-cols-2">
            <div className="md:col-span-2 flex items-center justify-between">
              <div>
                <div className="text-[9px] tracking-[0.32em] text-[#d62f3d]">{current.title}</div>
                <div className="mt-2 text-sm tracking-[0.12em] text-white">
                  Tell us what should move.
                </div>
              </div>
              <button
                type="button"
                onClick={() => setView("offer")}
                className="text-[10px] tracking-[0.24em] text-white/45 hover:text-white"
              >
                BACK
              </button>
            </div>
            {(
              [
                ["name", "NAME"],
                ["domain", "DOMAIN / COMPANY"],
                ["channel", "EMAIL"],
              ] as const
            ).map(([key, label]) => (
              <label key={key} className="text-[9px] tracking-[0.2em] text-white/50">
                {label}
                <input
                  required
                  value={form[key]}
                  onChange={(event) => setForm({ ...form, [key]: event.target.value })}
                  className="mt-2 w-full border border-white/15 bg-white/[0.04] px-3 py-3 text-sm tracking-normal text-white outline-none focus:border-[#d62f3d]"
                />
              </label>
            ))}
            <label className="text-[9px] tracking-[0.2em] text-white/50 md:col-span-2">
              WHAT SHOULD WE BUILD?
              <textarea
                required
                value={form.desire}
                onChange={(event) => setForm({ ...form, desire: event.target.value })}
                className="mt-2 min-h-24 w-full resize-y border border-white/15 bg-white/[0.04] px-3 py-3 text-sm tracking-normal text-white outline-none focus:border-[#d62f3d]"
              />
            </label>
            <div className="md:col-span-2 flex flex-wrap items-center justify-between gap-4">
              <div className="max-w-md text-[10px] leading-relaxed tracking-[0.14em] text-white/40">
                {checkoutConfigured(selected)
                  ? "Your brief will continue to secure checkout."
                  : "This path is currently qualification-first."}
                {message && <span className="ml-2 text-[#d62f3d]">{message}</span>}
              </div>
              <button
                disabled={busy}
                className="border border-[#d62f3d] bg-[#d62f3d] px-5 py-3 text-[10px] tracking-[0.3em] text-black transition hover:bg-white disabled:opacity-50"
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
          <div className="mt-8 border-l-2 border-[#d62f3d] py-4 pl-5 text-sm tracking-[0.12em] text-white">
            The brief is in motion. We will take it from here.
          </div>
        )}
      </div>
    </section>
  );
}
