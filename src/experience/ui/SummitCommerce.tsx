import { useEffect, useRef, useState, type FormEvent } from "react";
import { rite, smooth } from "../rite";
import { submitLead } from "../../lib/leads";
import { checkoutConfigured, checkoutUrl } from "../../lib/commerce";

type View = "arrival" | "brief" | "sent";
const QUESTIONS = [
  ["What should exist?", "A digital experience, interface, or system."],
  ["Who is it for?", "A company, product, audience, or place."],
  ["Who are we speaking with?", "Your name."],
  ["Where should we reply?", "Your email address."],
] as const;
const PARTICLES = Array.from({ length: 96 }, (_, i) => ({
  x: 8 + ((i * 37) % 84),
  y: 28 + ((i * 61) % 42),
  delay: (i % 12) * 0.09,
  scale: 0.55 + ((i * 17) % 11) / 20,
}));

function Formation({ active }: { active: boolean }) {
  return (
    <div className={`summit-formation ${active ? "is-active" : ""}`} aria-hidden="true">
      <div className="summit-stream summit-stream-a" />
      <div className="summit-stream summit-stream-b" />
      <div className="summit-stream summit-stream-c" />
      <div className="summit-glyphs">
        {PARTICLES.map((particle, i) => (
          <i
            key={i}
            style={{
              left: `${particle.x}%`,
              top: `${particle.y}%`,
              animationDelay: `${particle.delay}s`,
              transform: `scale(${particle.scale})`,
            }}
          />
        ))}
      </div>
      <div className="summit-wordmark">
        <span>APOTHEOSIS</span>
        <small>LABS</small>
      </div>
    </div>
  );
}

function LiquidMass({ step, value }: { step: number; value: string }) {
  const scale = 0.72 + Math.min(0.42, value.length / 80) + step * 0.025;
  return (
    <div className="summit-mass" aria-hidden="true" style={{ transform: `scale(${scale})` }}>
      <div className="summit-mass-core" />
      <div className="summit-mass-ring" />
      <div className="summit-mass-ring summit-mass-ring-two" />
    </div>
  );
}

export function SummitCommerce() {
  const root = useRef<HTMLDivElement>(null);
  const [view, setView] = useState<View>("arrival");
  const [step, setStep] = useState(0);
  const [message, setMessage] = useState("");
  const [busy, setBusy] = useState(false);
  const [form, setForm] = useState({ desire: "", audience: "", name: "", email: "" });

  useEffect(() => {
    let raf = 0;
    const tick = () => {
      raf = requestAnimationFrame(tick);
      if (!root.current) return;
      const presence = rite.phase === "summit" ? smooth(0.94, 0.985, rite.altitude) : 0;
      root.current.style.opacity = String(presence);
      root.current.style.pointerEvents = presence > 0.82 ? "auto" : "none";
      root.current.style.setProperty("--cursor-x", `${50 + rite.px * 4}%`);
      root.current.style.setProperty("--cursor-y", `${50 - rite.py * 4}%`);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, []);

  const submit = async (event: FormEvent) => {
    event.preventDefault();
    if (step < QUESTIONS.length - 1) {
      setStep((value) => value + 1);
      setMessage("");
      return;
    }
    setBusy(true);
    const result = await submitLead({
      name: form.name,
      domain: form.audience,
      channel: form.email,
      desire: form.desire,
      timestamp: Date.now(),
      altitude: rite.altitude,
      lens: "summit",
    });
    if (!result.ok) {
      setMessage(
        result.reason === "not-configured"
          ? "Reply delivery is not configured yet."
          : "We could not send that brief. Please try again.",
      );
      setBusy(false);
      return;
    }
    const next = checkoutUrl("commission");
    if (next) {
      window.location.assign(next);
      return;
    }
    setView("sent");
    setBusy(false);
  };

  const key = ["desire", "audience", "name", "email"][step]! as keyof typeof form;
  const [question, placeholder] = QUESTIONS[step]!;
  return (
    <section
      ref={root}
      data-primary="summit"
      data-owner="summit-copy"
      className="summit-root"
      aria-live="polite"
    >
      <div className="summit-light" aria-hidden="true" />
      {view === "arrival" && (
        <div className="summit-arrival">
          <Formation active />
          <div className="summit-resolution">
            <p>We design and build digital experiences, interfaces and systems.</p>
            <p>
              Commissions begin at <strong>$15,000.</strong>
            </p>
            <button type="button" onClick={() => setView("brief")}>
              Commission
            </button>
          </div>
        </div>
      )}
      {view === "brief" && (
        <form className="summit-brief" onSubmit={submit}>
          <div className="summit-brief-art">
            <LiquidMass step={step} value={form[key]} />
            <span className="summit-step">{String(step + 1).padStart(2, "0")} / 04</span>
          </div>
          <div className="summit-question">
            <p className="summit-kicker">APOTHEOSIS LABS / COMMISSION</p>
            <h1>{question}</h1>
            <label>
              <span className="sr-only">{question}</span>
              {key === "desire" ? (
                <textarea
                  required
                  autoFocus
                  value={form[key]}
                  placeholder={placeholder}
                  onChange={(event) => setForm({ ...form, [key]: event.target.value })}
                />
              ) : (
                <input
                  required
                  autoFocus
                  type={key === "email" ? "email" : "text"}
                  value={form[key]}
                  placeholder={placeholder}
                  onChange={(event) => setForm({ ...form, [key]: event.target.value })}
                />
              )}
            </label>
            {message && <p className="summit-message">{message}</p>}
            <div className="summit-question-actions">
              <button type="button" onClick={() => (step ? setStep(step - 1) : setView("arrival"))}>
                Back
              </button>
              <button type="submit" disabled={busy}>
                {busy
                  ? "Sending"
                  : step === QUESTIONS.length - 1
                    ? checkoutConfigured("commission")
                      ? "Continue"
                      : "Send"
                    : "Next"}
              </button>
            </div>
          </div>
        </form>
      )}
      {view === "sent" && (
        <div className="summit-sent">
          <Formation active />
          <p>A brief, a reply, then payment.</p>
        </div>
      )}
      <span className="summit-return">Scroll to return</span>
    </section>
  );
}
