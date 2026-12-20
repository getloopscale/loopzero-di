import "reflect-metadata";
import { describe, expect, it } from "vitest";
import { Cron, readCronMetadata } from "../src/decorators/cron.js";

/**
 * `readCronMetadata` returns a Map keyed by method. The multi-method contract that
 * shape exists for is covered in `cron-hitl-multi-method.test.ts`; this file covers a
 * single decorated method.
 */
describe("@Cron", () => {
  it("stores schedule and method key", () => {
    class A {
      @Cron({ schedule: "*/5 * * * *" })
      async run(): Promise<void> {}
    }
    const meta = readCronMetadata(A).get("run");
    expect(meta?.schedule).toBe("*/5 * * * *");
    expect(meta?.methodKey).toBe("run");
  });
});
