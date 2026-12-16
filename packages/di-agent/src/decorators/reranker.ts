import "reflect-metadata";
import { AGENT_METADATA_KEYS } from "../metadata-keys.js";

/** What {@link Reranker} declares: which provider and model score the candidates, and how many
 *  survive (`topN`). */
export interface RerankerOptions {
  provider?: string;
  model?: string;
  topN?: number;
}

/**
 * Declare a property as the reranking step that reorders what a retriever returned.
 *
 * Records metadata only. Nothing reads it, neither this package nor `loopzero-sdk`, so the
 * decorator changes no behaviour.
 *
 * @deprecated Records metadata nothing reads. loopzero-sdk has no equivalent to point to.
 */
export function Reranker(options: RerankerOptions): PropertyDecorator {
  return (target: object, propertyKey: string | symbol) => {
    const existing: Map<string | symbol, RerankerOptions> =
      Reflect.getMetadata(AGENT_METADATA_KEYS.RERANKER, target.constructor) ?? new Map();
    existing.set(propertyKey, options);
    Reflect.defineMetadata(AGENT_METADATA_KEYS.RERANKER, existing, target.constructor);
  };
}

/** Every `@Reranker` on a class, keyed by the property it was applied to.
 *
 * @deprecated Records metadata nothing reads. loopzero-sdk has no equivalent to point to.
 */
export function readRerankerMetadata(
  target: abstract new (...args: never) => unknown,
): ReadonlyMap<string | symbol, RerankerOptions> {
  return Reflect.getMetadata(AGENT_METADATA_KEYS.RERANKER, target) ?? new Map();
}
