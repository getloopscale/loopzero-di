import "reflect-metadata";
import { describe, expect, it } from "vitest";

import { Hitl, readHitlMetadata } from "../src/decorators/hitl.js";

/**
 * `readHitlMetadata` returns a Map keyed by method. The multi-method contract that
 * shape exists for is covered in `cron-hitl-multi-method.test.ts`; this file covers a
 * single decorated method.
 */
describe("@Hitl", () => {
  it("stores tools list and method key", () => {
    class MyAgent {
      @Hitl({ tools: ["execute"] })
      async approve(_name: string, _input: unknown): Promise<boolean> {
        return true;
      }
    }
    const meta = readHitlMetadata(MyAgent).get("approve");
    expect(meta?.tools).toEqual(["execute"]);
    expect(meta?.methodKey).toBe("approve");
  });

  it("defaults timeoutMs to undefined", () => {
    class A {
      @Hitl({ tools: ["exec"] })
      async approve(): Promise<boolean> {
        return true;
      }
    }
    expect(readHitlMetadata(A).get("approve")?.timeoutMs).toBeUndefined();
  });

  it("preserves a symbol method key", () => {
    const sym = Symbol("approve");
    class A {
      @Hitl({ tools: ["exec"] })
      [sym](): boolean {
        return true;
      }
    }
    expect(readHitlMetadata(A).get(sym)?.methodKey).toBe(sym);
  });
});
