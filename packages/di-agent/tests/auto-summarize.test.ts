import "reflect-metadata";
import { describe, expect, it } from "vitest";

import { AutoSummarize, readAutoSummarizeMetadata } from "../src/decorators/auto-summarize.js";

describe("@AutoSummarize", () => {
  it("stores config on decorated class", () => {
    @AutoSummarize({ triggerFraction: 0.9 })
    class MyAgent {}
    const meta = readAutoSummarizeMetadata(MyAgent);
    expect(meta?.triggerFraction).toBe(0.9);
  });

  it("applies defaults when called without args", () => {
    @AutoSummarize()
    class MyAgent {}
    const meta = readAutoSummarizeMetadata(MyAgent);
    expect(meta?.triggerFraction).toBe(0.85);
    expect(meta?.keepNewest).toBe(4);
  });

  it("returns undefined for undecorated class", () => {
    class Plain {}
    expect(readAutoSummarizeMetadata(Plain)).toBeUndefined();
  });
});
