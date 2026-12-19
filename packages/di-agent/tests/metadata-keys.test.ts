import "reflect-metadata";
import { METADATA_KEYS } from "loopzero-di";
import { describe, expect, it } from "vitest";
import { readToolMetadata, Tool } from "../src/index.js";

describe("AGENT_METADATA_KEYS", () => {
  it("reads @Tool back, and reads metadata written under the loopzero-di key", () => {
    class A {
      @Tool({ name: "t", description: "d" })
      run(): void {}
    }
    expect(readToolMetadata(A).get("run")).toEqual({ name: "t", description: "d" });

    class B {}
    Reflect.defineMetadata(
      METADATA_KEYS.TOOL,
      new Map([["x", { name: "n", description: "d" }]]),
      B,
    );
    expect(readToolMetadata(B).get("x")?.name).toBe("n");
  });
});
