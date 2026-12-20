import "reflect-metadata";
import { describe, expect, it } from "vitest";

import { readSandboxMetadata, UseSandbox } from "../src/decorators/use-sandbox.js";

describe("@UseSandbox", () => {
  it("stores metadata on decorated property", () => {
    class MyAgent {
      @UseSandbox({ backend: "docker" })
      sandbox!: unknown;
    }
    const meta = readSandboxMetadata(MyAgent);
    expect(meta.get("sandbox")).toEqual({ backend: "docker" });
  });

  it("stores default empty options", () => {
    class MyAgent {
      @UseSandbox()
      sandbox!: unknown;
    }
    expect(readSandboxMetadata(MyAgent).get("sandbox")).toEqual({});
  });

  it("supports multiple decorated properties", () => {
    class MyAgent {
      @UseSandbox({ backend: "local" })
      localSandbox!: unknown;

      @UseSandbox({ backend: "docker" })
      dockerSandbox!: unknown;
    }
    const meta = readSandboxMetadata(MyAgent);
    expect(meta.size).toBe(2);
    expect(meta.get("localSandbox")?.backend).toBe("local");
    expect(meta.get("dockerSandbox")?.backend).toBe("docker");
  });

  it("returns empty map for undecorated class", () => {
    class Plain {}
    expect(readSandboxMetadata(Plain).size).toBe(0);
  });
});
