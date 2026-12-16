import { describe, expect, it } from "vitest";

import { Container, Inject, Injectable, Scope } from "../src/index.js";

describe("an alias resolves its target every time", () => {
  it("returns the current request's instance through the alias", async () => {
    let id = 0;
    const c = new Container({
      providers: [
        { provide: "db", scope: Scope.REQUEST, useFactory: () => ++id },
        { provide: "alias", useExisting: "db" },
      ],
    });
    const seen: unknown[] = [];
    for (let i = 0; i < 2; i++) {
      await c.runInRequest(() => {
        seen.push([c.resolve("db"), c.resolve("alias")]);
      });
    }
    expect(seen).toEqual([
      [1, 1],
      [2, 2],
    ]);
  });

  it("resolves an alias of an async provider that nothing resolved yet", async () => {
    const c = new Container({
      providers: [
        { provide: "async", useFactory: async () => 42 },
        { provide: "other", useExisting: "async" },
      ],
    });
    await expect(c.resolveAsync("other")).resolves.toBe(42);
  });
});

describe("a singleton that depends on a request provider", () => {
  it("gets the current request's instance, not one an earlier request disposed", async () => {
    let id = 0;
    const AGENT = "agent";

    @Injectable()
    class Chat {
      constructor(@Inject(AGENT) readonly agent: { id: number; disposed: boolean }) {}
    }

    const c = new Container({
      providers: [
        {
          provide: AGENT,
          scope: Scope.REQUEST,
          useFactory: () => {
            const agent = { id: ++id, disposed: false, dispose: () => {} };
            agent.dispose = () => {
              agent.disposed = true;
            };
            return agent;
          },
        },
        Chat,
      ],
    });
    const seen: unknown[] = [];
    for (let i = 0; i < 2; i++) {
      await c.runInRequest(async () => {
        const chat = await c.resolveAsync(Chat);
        seen.push([chat.agent.id, chat.agent.disposed]);
      });
    }
    expect(seen).toEqual([
      [1, false],
      [2, false],
    ]);
  });

  it("stays a singleton when nothing below it is request scoped", () => {
    @Injectable()
    class Clock {}
    const c = new Container({ providers: [Clock] });
    expect(c.resolve(Clock)).toBe(c.resolve(Clock));
  });
});
