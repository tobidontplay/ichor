/**
 * Warms an engine chunk before the viewer pierces its horizon. The module
 * registry is shared with the lazy() mount in EngineInterior, so a preloaded
 * chunk makes the plunge render on the first frame instead of spooling.
 */
import type { EngineDef } from "../engines";

const LOADERS: Record<EngineDef["id"], () => Promise<unknown>> = {
  prism: () => import("@/experience/engines/prism/PrismStage"),
  mercury: () => import("@/experience/engines/mercury/MercuryMount"),
  radar: () => import("@/experience/engines/radar/terminal"),
  vault: () => import("@/experience/engines/vault/VaultStage"),
};

const started = new Set<string>();

export function preloadEngine(i: number, def?: EngineDef) {
  const id = def?.id;
  if (!id || i < 0 || started.has(id)) return;
  started.add(id);
  void LOADERS[id]().catch(() => started.delete(id));
}
