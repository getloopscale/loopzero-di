import "reflect-metadata";
import { describe, expect, it } from "vitest";
import { Retriever, readRetrieverMetadata } from "../src/decorators/retriever.js";

describe("@Retriever", () => {
  it("stores metadata on property", () => {
    class A {
      @Retriever({ topK: 10 }) p!: unknown;
    }
    expect(readRetrieverMetadata(A).get("p")).toEqual({ topK: 10 });
  });
  it("supports multiple properties", () => {
    class A {
      @Retriever({ topK: 10 }) a!: unknown;
      @Retriever({ topK: 10 }) b!: unknown;
    }
    expect(readRetrieverMetadata(A).size).toBe(2);
  });
  it("returns empty map without decorator", () => {
    class Plain {}
    expect(readRetrieverMetadata(Plain).size).toBe(0);
  });
});
