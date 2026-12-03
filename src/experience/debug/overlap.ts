type OwnerRecord = {
  owner: string;
  rect: { left: number; top: number; right: number; bottom: number; width: number; height: number };
};

type OverlapFailure = {
  scroll: number;
  a: string;
  b: string;
  overlapPx: number;
};

const waitFrame = () => new Promise<void>((resolve) => requestAnimationFrame(() => resolve()));

function visibleOwners(): OwnerRecord[] {
  const effectiveOpacity = (element: HTMLElement) => {
    let opacity = 1;
    let current: HTMLElement | null = element;
    while (current) {
      const style = getComputedStyle(current);
      opacity *= Number(style.opacity);
      if (style.visibility === "hidden" || style.display === "none") return 0;
      current = current.parentElement;
    }
    return opacity;
  };
  // A band owns one primary reading surface. Child telemetry labels may carry
  // data-owner for audit purposes, but they are not independent layout bands.
  const candidates = Array.from(
    document.querySelectorAll<HTMLElement>("[data-owner][data-primary]"),
  ).map((element) => {
    const style = getComputedStyle(element);
    const rect = element.getBoundingClientRect();
    return {
      owner: element.dataset["owner"] ?? "unknown",
      rect,
      visible: effectiveOpacity(element) > 0.1 && rect.width > 0 && rect.height > 0,
    };
  });
  return candidates
    .filter((entry) => entry.visible)
    .map(({ owner, rect }) => ({
      owner,
      rect: {
        left: rect.left,
        top: rect.top,
        right: rect.right,
        bottom: rect.bottom,
        width: rect.width,
        height: rect.height,
      },
    }));
}

function overlapPx(a: OwnerRecord["rect"], b: OwnerRecord["rect"]) {
  const width = Math.max(0, Math.min(a.right, b.right) - Math.max(a.left, b.left));
  const height = Math.max(0, Math.min(a.bottom, b.bottom) - Math.max(a.top, b.top));
  return width * height;
}

export async function checkOverlap() {
  const drive = (
    window as Window & {
      __drive?: {
        seek?: (value: number) => void;
        input?: (value: number) => void;
        setPhase?: (value: "ascent") => void;
      };
    }
  ).__drive;
  if (!drive?.seek || !drive.input) throw new Error("Overlap checker needs window.__drive");
  const failures: OverlapFailure[] = [];
  const sample = async (scroll: number) => {
    await waitFrame();
    await waitFrame();
    const owners = visibleOwners();
    for (let i = 0; i < owners.length; i++)
      for (let j = i + 1; j < owners.length; j++) {
        if (owners[i]!.owner === owners[j]!.owner) continue;
        const overlap = overlapPx(owners[i]!.rect, owners[j]!.rect);
        if (overlap > 4)
          failures.push({
            scroll,
            a: owners[i]!.owner,
            b: owners[j]!.owner,
            overlapPx: Math.round(overlap),
          });
      }
  };

  drive.setPhase?.("ascent");
  drive.seek(0);
  await sample(0);
  for (let i = 1; i <= 100; i++) {
    drive.input(0.01);
    await sample(i);
  }
  drive.seek(1);
  await sample(100);
  for (let i = 99; i >= 0; i--) {
    drive.input(-0.01);
    await sample(i);
  }

  const unique = failures.filter(
    (failure, index, all) =>
      index ===
      all.findIndex(
        (candidate) =>
          candidate.scroll === failure.scroll &&
          candidate.a === failure.a &&
          candidate.b === failure.b,
      ),
  );
  console.table(unique);
  console.info(`[overlap] ${unique.length} failures across forward and reverse 1% steps`);
  return { failures: unique, count: unique.length };
}

export function installOverlapDebug() {
  const target = window as Window & { __checkOverlap?: typeof checkOverlap };
  target.__checkOverlap = checkOverlap;
  console.info("[overlap] ready: run window.__checkOverlap() to check forward and reverse scroll");
  window.setTimeout(async () => {
    const result = await checkOverlap();
    const report = document.createElement("pre");
    report.dataset["overlapReport"] = "";
    report.textContent = `[overlap] ${result.count} failures across forward and reverse 1% steps\n${result.failures.map((failure) => `${failure.scroll}%\t${failure.a}\t${failure.b}\t${failure.overlapPx}px`).join("\n")}`;
    Object.assign(report.style, {
      position: "fixed",
      left: "12px",
      bottom: "12px",
      zIndex: "9999",
      maxWidth: "calc(100vw - 24px)",
      maxHeight: "40vh",
      overflow: "auto",
      padding: "8px",
      background: "#000",
      color: "#fff",
      font: "12px monospace",
      whiteSpace: "pre-wrap",
    });
    document.body.append(report);
  }, 500);
}
