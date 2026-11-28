import { describe, expect, it } from "vitest";

describe("studio foundation smoke test", () => {
  it("runs Vitest cleanly with strict TypeScript", () => {
    const studioName: string = "Design Studio";
    expect(studioName).toBe("Design Studio");
  });
});
