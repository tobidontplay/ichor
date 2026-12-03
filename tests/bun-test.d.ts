// Local typings for bun:test so `tsc --noEmit` can check the suite without
// installing @types/bun into a shared node_modules tree.
declare module "bun:test" {
  type MaybePromise = void | Promise<void>;

  export function describe(name: string, fn: () => MaybePromise): void;
  export function test(name: string, fn: () => MaybePromise): void;
  export function it(name: string, fn: () => MaybePromise): void;
  export function beforeEach(fn: () => MaybePromise): void;
  export function afterEach(fn: () => MaybePromise): void;
  export function beforeAll(fn: () => MaybePromise): void;
  export function afterAll(fn: () => MaybePromise): void;

  interface Matchers {
    toBe(expected: unknown): void;
    toEqual(expected: unknown): void;
    toBeCloseTo(expected: number, numDigits?: number): void;
    toBeGreaterThan(expected: number): void;
    toBeGreaterThanOrEqual(expected: number): void;
    toBeLessThan(expected: number): void;
    toBeLessThanOrEqual(expected: number): void;
    toBeNull(): void;
    toBeUndefined(): void;
    toBeDefined(): void;
    toBeTruthy(): void;
    toBeFalsy(): void;
    toHaveLength(length: number): void;
    toContain(item: unknown): void;
    toThrow(expected?: unknown): void;
    not: Matchers;
  }

  export function expect(actual: unknown): Matchers;
}
