import { afterEach, describe, expect, it } from "vitest";

import { Module } from "../src/decorators/module.js";
import {
  Inject,
  Injectable,
  Optional,
  PostConstruct,
  PreDestroy,
  Primary,
  Qualifier,
  ReflectMetadataMissingError,
} from "../src/index.js";

// A consumer who forgets `import "reflect-metadata"` meets the decorators first, at class
// definition. They have to fail with the error that names the fix, not with
// `TypeError: Reflect.defineMetadata is not a function`.

/**
 * Run `fn` with the two functions `reflect-metadata` installs removed, then put them back.
 * The restore runs in `finally` so a failing assertion cannot leave the polyfill missing for
 * the rest of the file.
 */
function withoutReflectMetadata<T>(fn: () => T): T {
  const holder = Reflect as unknown as Record<string, unknown>;
  const savedGet = holder.getMetadata;
  const savedDefine = holder.defineMetadata;
  delete holder.getMetadata;
  delete holder.defineMetadata;
  try {
    return fn();
  } finally {
    holder.getMetadata = savedGet;
    holder.defineMetadata = savedDefine;
  }
}

afterEach(() => {
  const holder = Reflect as unknown as Record<string, unknown>;
  expect(typeof holder.getMetadata).toBe("function");
  expect(typeof holder.defineMetadata).toBe("function");
});

describe("decorators without reflect-metadata", () => {
  it("@Injectable() throws ReflectMetadataMissingError", () => {
    class Service {}
    expect(() => withoutReflectMetadata(() => Injectable()(Service))).toThrowError(
      ReflectMetadataMissingError,
    );
  });

  it("parameter decorators throw ReflectMetadataMissingError", () => {
    class Service {}
    expect(() => withoutReflectMetadata(() => Inject("DB")(Service, undefined, 0))).toThrowError(
      ReflectMetadataMissingError,
    );
    expect(() => withoutReflectMetadata(() => Optional()(Service, undefined, 0))).toThrowError(
      ReflectMetadataMissingError,
    );
    expect(() =>
      withoutReflectMetadata(() => Qualifier("main")(Service, undefined, 0)),
    ).toThrowError(ReflectMetadataMissingError);
  });

  it("class and method decorators throw ReflectMetadataMissingError", () => {
    class Service {
      start(): void {}
    }
    expect(() => withoutReflectMetadata(() => Primary(Service))).toThrowError(
      ReflectMetadataMissingError,
    );
    expect(() => withoutReflectMetadata(() => Module({})(Service))).toThrowError(
      ReflectMetadataMissingError,
    );
    expect(() =>
      withoutReflectMetadata(() => PostConstruct(Service.prototype, "start")),
    ).toThrowError(ReflectMetadataMissingError);
    expect(() => withoutReflectMetadata(() => PreDestroy(Service.prototype, "start"))).toThrowError(
      ReflectMetadataMissingError,
    );
  });
});
