import { useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { ArrowRight, Radio, X } from "lucide-react";
import { setPhase, rite } from "../rite";
import { seek } from "../engine";
import { leadConfigured, submitLead, type LeadPayload } from "../../lib/leads";
import { STRINGS } from "../core/strings";

type FieldKey = "name" | "domain" | "desire" | "channel";

interface Field {
  key: FieldKey;
  label: string;
  question: string;
  placeholder: string;
  required?: boolean;
  long?: boolean;
  hint: string;
}

/** The single engagement capture. One field at a time, one golden brief. */
const F = STRINGS.brief.fields;
const FIELDS: Field[] = [
  { key: "name", ...F.name, required: true },
  { key: "domain", ...F.domain },
  { key: "desire", ...F.desire, required: true, long: true },
  { key: "channel", ...F.channel, required: true },
];

const payloadEmail = (v: string | undefined) => (v ?? "").trim();

const GOLD = "#B8520E";
const GOLD_HOT = "#FFC533";
const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

interface Spark {
  id: number;
  x: number;
  y: number;
  dx: number;
  dy: number;
}

/**
 * The Golden Brief Terminal. The only conversion path. Every typed glyph feeds
 * the singularity as a golden spark, the accretion disk behind the Forge heats
 * with the offering weight, and the taking dissolves the terminal into the
 * white-gold flash that becomes the afterimage.
 */
export function BriefTerminal() {
  const [step, setStep] = useState(0);
  const [values, setValues] = useState<Partial<Pick<LeadPayload, FieldKey>>>({});
  const [error, setError] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [taking, setTaking] = useState(false);
  /** visible delivery feedback: sent, or not sent because no key is set */
  const [notice, setNotice] = useState<"" | "sent" | "not-configured">("");
  const [sparks, setSparks] = useState<Spark[]>([]);
  const shell = useRef<HTMLDivElement>(null);
  const firstField = useRef<HTMLInputElement | HTMLTextAreaElement | null>(null);
  const timers = useRef<number[]>([]);
  const sparkId = useRef(0);
  const lenRef = useRef<Record<string, number>>({});

  const field = FIELDS[Math.min(step, FIELDS.length - 1)]!;
  const last = step === FIELDS.length - 1;
  const emailValid = field.key === "channel" && EMAIL_RE.test((values.channel ?? "").trim());

  // the disk starts cold with each fresh terminal
  useEffect(() => {
    rite.discHeat = 0;
    return () => {
      rite.discHeat = 0;
    };
  }, []);

  const abort = () => {
    // leave the summit: hand the visitor back into the shaft
    seek(0.9);
  };

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") abort();
      if (e.key === "Tab" && shell.current) {
        const nodes = shell.current.querySelectorAll<HTMLElement>(
          "input, textarea, button, [href], [tabindex]:not([tabindex='-1'])",
        );
        if (!nodes.length) return;
        const first = nodes[0]!;
        const lastNode = nodes[nodes.length - 1]!;
        if (!e.shiftKey && document.activeElement === lastNode) {
          e.preventDefault();
          first.focus();
        } else if (e.shiftKey && document.activeElement === first) {
          e.preventDefault();
          lastNode.focus();
        }
      }
    };
    window.addEventListener("keydown", onKey, true);
    timers.current.push(window.setTimeout(() => firstField.current?.focus(), 180));
    return () => {
      window.removeEventListener("keydown", onKey, true);
      timers.current.forEach((id) => clearTimeout(id));
      timers.current = [];
    };
  }, []);

  /** A typed glyph becomes a golden spark that drifts to the singularity. */
  const spawnSparks = (n: number) => {
    if (n <= 0) return;
    const card = shell.current?.querySelector("[data-offering-card]");
    const rect = card?.getBoundingClientRect();
    // the sparks drift to the Forge disk itself when its probe is on; while
    // the spiral is gone they fall back to the screen anchor the terminal
    // rests at
    const cx = rite.diskScreen[0] > 1 ? rite.diskScreen[0] : window.innerWidth / 2;
    const cy = rite.diskScreen[1] > 1 ? rite.diskScreen[1] : window.innerHeight * 0.46;
    const batch: Spark[] = [];
    const ids: number[] = [];
    for (let i = 0; i < n && i < 8; i++) {
      const id = ++sparkId.current;
      ids.push(id);
      const sx = rect ? rect.left + Math.random() * rect.width : cx;
      const sy = rect ? rect.top + Math.random() * rect.height * 0.5 : cy;
      batch.push({ id, x: sx, y: sy, dx: cx - sx, dy: cy - sy });
    }
    setSparks((prev) => [...prev, ...batch]);
    timers.current.push(
      window.setTimeout(() => setSparks((prev) => prev.filter((s) => !ids.includes(s.id))), 950),
    );
  };

  const set = (v: string) => {
    const prev = lenRef.current[field.key] ?? 0;
    lenRef.current[field.key] = v.length;
    setValues((prevValues) => ({ ...prevValues, [field.key]: v }));
    if (error) setError("");
    const added = v.length - prev;
    if (added > 0) {
      rite.discHeat = Math.min(0.85, rite.discHeat + 0.03 * Math.min(added, 4));
      spawnSparks(added);
    }
  };

  const advance = () => {
    if (field.required && !(values[field.key] ?? "").trim()) {
      setError(STRINGS.brief.errors.blank);
      return;
    }
    if (field.key === "channel" && !EMAIL_RE.test((values[field.key] ?? "").trim())) {
      setError(STRINGS.brief.errors.email);
      return;
    }
    if (!last) {
      setStep(step + 1);
      timers.current.push(window.setTimeout(() => firstField.current?.focus(), 120));
      return;
    }
    const idx = FIELDS.findIndex((f) => f.required && !(values[f.key] ?? "").trim());
    if (idx >= 0) {
      setStep(idx);
      setError(STRINGS.brief.errors.blank);
      return;
    }
    setSubmitting(true);
    const payload: LeadPayload = {
      name: (values.name ?? "").trim(),
      domain: (values.domain ?? "").trim(),
      desire: (values.desire ?? "").trim(),
      channel: (values.channel ?? "").trim(),
      timestamp: Date.now(),
      altitude: rite.altitude,
      lens: "APEX",
    };
    void submitLead(payload).then((result) => {
      if (result.ok) {
        const dl = (window as unknown as { dataLayer?: unknown[] }).dataLayer;
        dl?.push({ event: "brief_submitted", domain: payload.domain, lens: payload.lens });
        // the delivery is confirmed on screen first, then the taking begins
        setNotice("sent");
        timers.current.push(
          window.setTimeout(() => {
            setTaking(true);
            timers.current.push(window.setTimeout(() => setPhase("offering"), 650));
          }, 1600),
        );
        return;
      }
      setSubmitting(false);
      if (result.reason === "not-configured") {
        // never the taking: nothing left the building, and the screen says so
        setNotice("not-configured");
        return;
      }
      setError(
        result.reason === "network" ? STRINGS.brief.errors.network : STRINGS.brief.errors.rejected,
      );
    });
  };

  const desireChars = (values.desire ?? "").split("").slice(0, 24);
  const constellation = desireChars.map((ch, i) => {
    const n = Math.max(2, desireChars.length);
    const t = i / (n - 1);
    const ang = Math.PI + t * Math.PI;
    return { ch, x: 100 + Math.cos(ang) * 82, y: 60 + Math.sin(ang) * 40 };
  });

  const body = (
    <div
      ref={shell}
      role="dialog"
      aria-modal="true"
      aria-label={STRINGS.brief.dialogLabel}
      className="fixed inset-0 z-[260] bg-eng-void/65 backdrop-blur-md"
      style={{
        opacity: taking ? 0 : 1,
        transform: taking ? "scale(1.04)" : "scale(1)",
        transition:
          "opacity 0.65s cubic-bezier(0.16,1,0.3,1), transform 0.65s cubic-bezier(0.16,1,0.3,1)",
        pointerEvents: taking ? "none" : "auto",
      }}
    >
      {/* the accretion disk glows behind the translucent terminal */}
      <div
        aria-hidden
        className="pointer-events-none absolute inset-0"
        style={{
          background: "radial-gradient(circle at 50% 46%, rgba(199,123,34,0.22), transparent 62%)",
        }}
      />

      {/* typed glyphs streaming to the singularity */}
      {sparks.map((s) => (
        <span
          key={s.id}
          className="apy-spark"
          style={
            {
              left: s.x,
              top: s.y,
              "--dx": `${s.dx}px`,
              "--dy": `${s.dy}px`,
            } as React.CSSProperties
          }
        />
      ))}

      <button
        onClick={abort}
        className="absolute right-6 top-6 z-10 flex items-center gap-2 border border-eng-hairline px-4 py-2 font-mono text-[10px] tracking-[0.3em] text-eng-ink-dim transition-colors hover:border-eng-amber hover:text-eng-gold"
      >
        <X className="size-3" /> ABORT / ESC
      </button>

      <div className="absolute left-6 top-6 z-10 max-w-xs font-mono text-[10px] leading-relaxed tracking-[0.28em] text-eng-ink-faint">
        APX GOLDEN BRIEF / THE FORGE
        <p className="mt-3 tracking-[0.14em] text-eng-ink-faint/80">
          Four fields, one brief. The words feed the Ichor at the summit.
        </p>
      </div>

      {/* offering telemetry: the disk heats with every field */}
      <div className="absolute left-6 top-32 z-10 font-mono text-[9px] leading-loose tracking-[0.28em] text-eng-ink-faint">
        <div>
          OFFERING WEIGHT{" "}
          <span className="text-eng-gold">{String(step + 1).padStart(3, "0")} / 004</span>
        </div>
        <div>
          DISK ENERGY{" "}
          <span className="text-eng-gold">{Math.min(100, Math.round(rite.discHeat * 118))}%</span>
        </div>
        <div>
          CORE TEMPERATURE{" "}
          <span className="text-eng-gold">
            {last ? "CRITICAL" : `${612 + Math.round(rite.discHeat * 700)}K`}
          </span>
        </div>
      </div>

      <div className="absolute inset-x-0 bottom-0 z-10 mx-auto w-full max-w-xl px-6 pb-14 md:bottom-14">
        <div
          data-offering-card
          key={step}
          className="relative border border-[#B8520E]/30 bg-eng-void/85 p-7 backdrop-blur-xl"
          style={{
            animation: "ap-slice-in 520ms cubic-bezier(.16,1,.3,1) both",
            boxShadow: "0 40px 120px -60px rgba(255,176,84,0.35)",
          }}
        >
          {/* field 03: the desire becomes a constellation of gold letters */}
          {field.key === "desire" && constellation.length >= 2 && (
            <svg
              aria-hidden
              className="pointer-events-none absolute inset-x-0 -top-16 mx-auto w-[440px] max-w-full"
              viewBox="0 0 200 120"
            >
              {constellation.slice(1).map((p, i) => (
                <line
                  key={`l${i}`}
                  x1={constellation[i]!.x}
                  y1={constellation[i]!.y}
                  x2={p.x}
                  y2={p.y}
                  stroke={GOLD}
                  strokeOpacity={0.5}
                  strokeWidth={0.4}
                />
              ))}
              {constellation.map((p, i) => (
                <text
                  key={`c${i}`}
                  x={p.x}
                  y={p.y}
                  fill={GOLD_HOT}
                  fontSize={9}
                  textAnchor="middle"
                  opacity={0.85}
                  fontFamily="'JetBrains Mono', ui-monospace, monospace"
                >
                  {p.ch}
                </text>
              ))}
            </svg>
          )}

          <div className="flex items-baseline justify-between font-mono text-[10px] tracking-[0.3em] uppercase">
            <span className="text-eng-gold">{field.label}</span>
            <span className="text-eng-ink-faint">
              {step + 1} / {FIELDS.length}
            </span>
          </div>

          <label className="mt-5 block">
            <span className="block font-mono text-2xl font-light leading-tight tracking-[0.06em] text-eng-ink md:text-3xl">
              {field.question}
            </span>
            <div className="relative mt-4">
              {field.long ? (
                <textarea
                  ref={(el) => {
                    firstField.current = el;
                  }}
                  value={values[field.key] ?? ""}
                  onChange={(e) => set(e.target.value)}
                  rows={3}
                  placeholder={field.placeholder}
                  className="w-full resize-none border-b border-eng-hairline bg-transparent pb-2 font-mono text-sm leading-relaxed tracking-[0.08em] text-eng-ink outline-none placeholder:text-[11px] placeholder:tracking-[0.28em] placeholder:text-eng-ink-faint focus:border-[#B8520E]"
                />
              ) : (
                <input
                  ref={(el) => {
                    firstField.current = el;
                  }}
                  value={values[field.key] ?? ""}
                  onChange={(e) => set(e.target.value)}
                  onKeyDown={(e) => e.key === "Enter" && advance()}
                  placeholder={field.placeholder}
                  className="w-full border-b border-eng-hairline bg-transparent pb-3 font-mono text-2xl font-light tracking-[0.08em] text-eng-ink outline-none placeholder:text-[11px] placeholder:tracking-[0.28em] placeholder:text-eng-ink-faint focus:border-[#B8520E] md:text-3xl"
                />
              )}
              {/* field 04: the receiver ring locks as the address validates */}
              {emailValid && <div className="apy-receiver" />}
            </div>
          </label>

          <p className="mt-3 font-mono text-[10px] uppercase tracking-[0.14em] text-eng-ink-faint">
            {field.hint}
          </p>
          {error && (
            <p role="alert" className="mt-3 font-mono text-[11px] tracking-[0.14em] text-eng-ember">
              {error}
            </p>
          )}
          {!leadConfigured && notice !== "not-configured" && last && (
            <p
              data-brief-status="unconfigured"
              className="mt-3 border border-eng-ember/50 px-3 py-2 font-mono text-[10px] tracking-[0.2em] text-eng-ember"
            >
              {STRINGS.brief.notConfigured}
            </p>
          )}
          {notice === "not-configured" && (
            <p
              role="alert"
              data-brief-status="not-sent"
              className="mt-3 border border-eng-ember px-3 py-2 font-mono text-[10px] tracking-[0.2em] text-eng-ember"
            >
              {STRINGS.brief.notConfiguredAfter}
            </p>
          )}
          {notice === "sent" && (
            <p
              role="status"
              data-brief-status="sent"
              className="mt-3 border border-[#B8520E] px-3 py-2 font-mono text-[10px] tracking-[0.2em] text-[#FFC533]"
            >
              {STRINGS.brief.sent(payloadEmail(values.channel))}
            </p>
          )}

          <div className="mt-6 flex gap-3">
            {step > 0 && (
              <button
                onClick={() => setStep(step - 1)}
                className="border border-eng-hairline px-5 py-4 font-mono text-[10px] tracking-[0.28em] text-eng-ink-dim transition-colors hover:border-eng-amber hover:text-eng-gold"
              >
                {STRINGS.brief.back}
              </button>
            )}
            <button
              onClick={advance}
              disabled={submitting}
              data-offering="brief-submit"
              className="flex flex-1 items-center justify-center gap-3 border border-[#B8520E] bg-[#B8520E]/10 px-6 py-4 font-mono text-[11px] tracking-[0.28em] text-[#FFC533] transition-colors hover:bg-[#B8520E]/20 disabled:opacity-50"
            >
              {submitting ? (
                STRINGS.brief.sending
              ) : last ? (
                <>
                  <Radio className="size-4" />
                  {STRINGS.brief.submit}
                </>
              ) : (
                <>
                  {STRINGS.brief.next} <ArrowRight className="size-3.5" />
                </>
              )}
            </button>
          </div>
        </div>
      </div>

      <style>{`
        .apy-spark {
          position: fixed;
          width: 4px;
          height: 4px;
          border-radius: 9999px;
          background: ${GOLD_HOT};
          box-shadow: 0 0 8px 2px rgba(255, 197, 51, 0.8);
          pointer-events: none;
          z-index: 300;
          animation: apy-spark-drift 900ms cubic-bezier(0.2, 0.8, 0.3, 1) forwards;
        }
        @keyframes apy-spark-drift {
          from { transform: translate(0, 0) scale(1); opacity: 1; }
          to { transform: translate(var(--dx), var(--dy)) scale(0.15); opacity: 0; }
        }
        .apy-receiver {
          position: absolute;
          inset: -12px;
          border: 1px solid rgba(255, 197, 51, 0.7);
          box-shadow: 0 0 18px -4px rgba(255, 197, 51, 0.5);
          pointer-events: none;
          animation: apy-lock 1.2s ease-in-out infinite;
        }
        @keyframes apy-lock {
          0%, 100% { opacity: 0.45; }
          50% { opacity: 1; }
        }
      `}</style>
    </div>
  );

  if (typeof document === "undefined") return null;
  return createPortal(body, document.body);
}
