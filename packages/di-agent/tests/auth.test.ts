import "reflect-metadata";
import { describe, expect, it } from "vitest";
import { Auth, readAuthMetadata } from "../src/decorators/auth.js";

describe("@Auth", () => {
  it("stores config on class", () => {
    @Auth({ providers: ["google"] })
    class A {}
    expect(readAuthMetadata(A)).toEqual({ providers: ["google"] });
  });
  it("stores defaults with empty options", () => {
    @Auth()
    class A {}
    expect(readAuthMetadata(A)).toEqual({});
  });
  it("returns undefined without decorator", () => {
    class Plain {}
    expect(readAuthMetadata(Plain)).toBeUndefined();
  });
});
