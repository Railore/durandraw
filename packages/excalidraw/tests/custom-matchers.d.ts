import "vitest";

declare module "vitest" {
  // Both parameters must match Bun's declaration for interface merging.
  // eslint-disable-next-line @typescript-eslint/no-unused-vars
  interface Matchers<R, T> {
    toBeNonNaNNumber(): R;
    toCloselyEqualPoints(
      points: readonly [number, number][],
      precision?: number,
    ): R;
  }
}
