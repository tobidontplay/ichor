// Shared reset for the mutable rite, shaft, boot, middle, and framing stores.
// Tests call this in beforeEach so each case starts from the same initial state.
import { resetShaft, shaft } from "../src/experience/engine";
import { framing } from "../src/experience/gl/framing";
import { rite } from "../src/experience/rite";
import { boot } from "../src/experience/surface/boot";
import { mid } from "../src/experience/surface/middle";

export function resetExperience() {
  resetShaft();
  shaft.reduced = false;
  shaft.energy = 0;

  rite.t = 0;
  rite.dt = 0;
  rite.timeScale = 1;
  rite.phase = "void";
  rite.phaseT = 0;
  rite.reduced = false;
  rite.dust = 0;
  rite.gather = 0;
  rite.churn = 0;
  rite.slab = 0;
  rite.letters = [0, 0, 0, 0, 0, 0, 0, 0, 0, 0];
  rite.letterOrder = null;
  rite.shatter = 0;
  rite.coalesce = 0;
  rite.polish = 0;
  rite.etch = 0;
  rite.hudIn = 0;
  rite.bootDone = 0;
  rite.path = null;
  rite.hovered = 0;
  rite.choiceReveal = 0;
  rite.sealLock = 0;
  rite.choiceFlare = 0;
  rite.discBloom = [0, 0];
  rite.discLabel = [0, 0, 0, 0];
  rite.discLabelOn = 0;
  rite.altitude = 0;
  rite.flow = 0;
  rite.temp = 0;
  rite.density = 0;
  rite.turbulence = 0;
  rite.nearSeal = 0;
  rite.nearIndex = -1;
  rite.membrane = 0;
  rite.insideEngine = 0;
  rite.lock = -1;
  rite.plunge = 0;
  rite.plungeVel = 0;
  rite.engine = -1;
  rite.spiral = 0;
  rite.offering = 0;
  rite.discHeat = 0;
  rite.flash = 0;
  rite.afterimage = 0;
  rite.diskScreen = [0, 0];
  rite.forge = 0;
  rite.forgeCycle = 0;
  rite.forgeUi = 0;
  rite.forgeSlice = 0.5;
  rite.forgeSpin = 0;
  rite.px = 0;
  rite.py = 0;
  rite.breath = 0;
  rite.quality = 1;

  boot.clock = 0;
  boot.vel = 0;

  mid.pick = null;
  mid.leather = 0;
  mid.brand = 0;
  mid.brandLin = [0.05, 0.14, 0.88];
  mid.nudge = 0;
  mid.rect = { x: 0, y: 0, w: 0, h: 0 };

  framing.zoom = 1.68;
}
