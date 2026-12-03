import { beforeEach, describe, expect, test } from "bun:test";
import { TIMING } from "../src/experience/core/tokens";
import { rite } from "../src/experience/rite";
import { beatPhase, boot, bootInput, heartbeat, stepBoot } from "../src/experience/surface/boot";
import { resetExperience } from "./reset";

describe("boot clock and heartbeat", () => {
  beforeEach(() => resetExperience());

  test("positive and negative scroll both feed the reversible boot clock", () => {
    rite.phase = "void";
    bootInput(0.2);
    expect(boot.vel).toBeGreaterThan(0);
    const forward = boot.vel;
    bootInput(-0.2);
    expect(boot.vel).toBeLessThan(forward);
    expect(boot.vel).toBeLessThanOrEqual(0);
    expect(boot.clock).toBe(0);
  });

  test("the boot clock can unwind while the visitor scrolls back", () => {
    rite.phase = "coalesce";
    bootInput(0.3);
    stepBoot(1 / 60);
    const after = boot.clock;
    expect(after).toBeGreaterThan(0);
    const vel = boot.vel;
    bootInput(-1);
    expect(boot.vel).toBeLessThan(vel);
    const held = boot.clock;
    stepBoot(1 / 60);
    expect(boot.clock).toBeLessThan(held);
  });

  test("choice scroll never picks and only feeds lean velocity when no path is sealed", () => {
    rite.phase = "choice";
    bootInput(0.5);
    expect(boot.vel).toBeGreaterThan(0);
    expect(boot.clock).toBe(0);
    boot.vel = 0;
    rite.path = "founder";
    bootInput(0.5);
    expect(boot.vel).toBeGreaterThan(0);
    bootInput(-1);
    expect(boot.vel).toBeLessThan(0);
  });

  test("stepBoot caps speed and, once settled, runs on to the choice by itself", () => {
    rite.phase = "coalesce";
    boot.clock = TIMING.boot.autoFrom;
    boot.vel = 0;
    stepBoot(0.5);
    expect(boot.clock).toBeGreaterThan(TIMING.boot.autoFrom);
  });

  test("reduced motion compresses the auto-run point and the speed cap together", () => {
    const k = TIMING.reducedScale;
    rite.reduced = true;
    rite.phase = "coalesce";
    boot.clock = TIMING.boot.autoFrom * k;
    boot.vel = 0;
    stepBoot(0.5);
    expect(boot.clock).toBeGreaterThan(TIMING.boot.autoFrom * k);
    expect(boot.clock).toBeLessThan(TIMING.boot.autoFrom);
  });

  test("the heartbeat has a lub, a smaller dub, and rest, and never depends on the boot clock", () => {
    const period = TIMING.boot.period;
    const lub = heartbeat(0.1 * period);
    const dub = heartbeat(0.33 * period);
    const rest = heartbeat(0.7 * period);
    expect(lub).toBeGreaterThan(0.8);
    expect(dub).toBeGreaterThan(0.4);
    expect(dub).toBeLessThan(lub);
    expect(rest).toBeLessThan(0.15);
    expect(heartbeat(period + 0.1 * period)).toBeCloseTo(lub, 8);
    expect(beatPhase(0)).toBe(0);
    expect(beatPhase(period / 2)).toBeCloseTo(0.5, 10);
    expect(beatPhase(period)).toBeCloseTo(0, 10);
  });
});
