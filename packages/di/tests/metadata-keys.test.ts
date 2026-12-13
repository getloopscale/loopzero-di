import { describe, expect, it } from "vitest";
import { METADATA_KEYS } from "../src/index.js";

describe("METADATA_KEYS compatibility", () => {
  it("keeps the 16 deprecated agent keys at their current values", () => {
    const agent = {
      SANDBOX: "getloopscale:di:sandbox",
      SUBAGENT: "getloopscale:di:subagent",
      SQUAD: "getloopscale:di:squad",
      STEP: "getloopscale:di:step",
      HITL: "getloopscale:di:hitl",
      AUTO_SUMMARIZE: "getloopscale:di:auto-summarize",
      TOOL: "getloopscale:di:tool",
      WORKFLOW: "getloopscale:di:workflow",
      EVAL: "getloopscale:di:eval",
      CRON: "getloopscale:di:cron",
      SUBSCRIPTION: "getloopscale:di:subscription",
      AUTH: "getloopscale:di:auth",
      RETRIEVER: "getloopscale:di:retriever",
      RERANKER: "getloopscale:di:reranker",
      TEXT_SPLITTER: "getloopscale:di:text-splitter",
      MEMORY_SCOPE: "getloopscale:di:memory-scope",
    };
    for (const [k, v] of Object.entries(agent)) {
      expect((METADATA_KEYS as Record<string, string>)[k]).toBe(v);
    }
    expect(Object.keys(METADATA_KEYS)).toHaveLength(24);
  });
});
