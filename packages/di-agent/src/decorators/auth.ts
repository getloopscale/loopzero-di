import "reflect-metadata";
import { AGENT_METADATA_KEYS } from "../metadata-keys.js";

import type { DecoratedClass } from "./decorated-class.js";

/** What {@link Auth} declares: the identity `providers` this agent accepts, and any transport
 *  `sessionConfig` they need. */
export interface AuthOptions {
  providers?: string[];
  sessionConfig?: unknown;
}

/**
 * Declare how an agent class authenticates the caller.
 *
 * Records metadata only. Nothing reads it, neither this package nor `loopzero-sdk`, so the
 * decorator changes no behaviour.
 *
 * @deprecated Records metadata nothing reads. Use the loopzero-sdk equivalent (loopzero-sdk/auth).
 */
export function Auth(options: AuthOptions = {}): ClassDecorator {
  return (target) => {
    Reflect.defineMetadata(AGENT_METADATA_KEYS.AUTH, options, target);
  };
}

/** The `@Auth` of a class, or `undefined` when it has none.
 *
 *  Class decorators are singular by nature, so this returns one object or `undefined` — unlike the
 *  property and method decorators, which accumulate into a map.
 *
 * @deprecated Records metadata nothing reads. Use the loopzero-sdk equivalent (loopzero-sdk/auth).
 */
export function readAuthMetadata(target: DecoratedClass): AuthOptions | undefined {
  return Reflect.getMetadata(AGENT_METADATA_KEYS.AUTH, target) as AuthOptions | undefined;
}
