import "reflect-metadata";
import { describe, expect, it } from "vitest";

import { readStepMetadata, Step } from "../src/decorators/step.js";

describe("@Step", () => {
  it("test_Step_stores_metadata", () => {
    class Pipeline {
      @Step()
      first(): string {
        return "1";
      }
      @Step({ after: "first" })
      second(): string {
        return "2";
      }
    }
    const meta = readStepMetadata(Pipeline);
    expect(meta.get("first")).toEqual({});
    expect(meta.get("second")).toEqual({ after: "first" });
  });

  it("test_empty_for_undecorated", () => {
    class Plain {}
    expect(readStepMetadata(Plain).size).toBe(0);
  });
});
