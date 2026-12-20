import "reflect-metadata";
import { describe, expect, it } from "vitest";

import { readSubAgentMetadata, SubAgent } from "../src/decorators/sub-agent.js";

describe("@SubAgent", () => {
  const baseSpec = {
    name: "researcher",
    description: "Research assistant",
    instructions: "Answer concisely.",
  };

  it("stores spec on decorated property", () => {
    class MyAgent {
      @SubAgent(baseSpec)
      researcher!: unknown;
    }
    const meta = readSubAgentMetadata(MyAgent);
    expect(meta.get("researcher")).toEqual(baseSpec);
  });

  it("supports multiple subagent properties", () => {
    class A {
      @SubAgent({ ...baseSpec, name: "researcher" })
      researcher!: unknown;

      @SubAgent({ ...baseSpec, name: "coder" })
      coder!: unknown;
    }
    const meta = readSubAgentMetadata(A);
    expect(meta.size).toBe(2);
  });

  it("returns empty map for undecorated class", () => {
    class Plain {}
    expect(readSubAgentMetadata(Plain).size).toBe(0);
  });
});
