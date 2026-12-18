# Changelog

## 0.2.3

### Patch Changes

- 59fd976: A singleton factory that returns or resolves to `undefined` runs once. The container read a cached `undefined` as a miss and called the factory again on every `resolve()` and `resolveAsync()`, repeating its side effects ([#14](https://github.com/getloopscale/loopzero-di/issues/14)).
- e7d1377: Resolving a class whose constructor carries `@Inject()` or `@Optional()` on a parameter that has no emitted `design:paramtypes` entry throws a `TypeError` naming the class and the parameter index. A rest parameter or a parameter with a default value is not counted by `Function.length`, so the container used to resolve such a class without the metadata and skip the explicit token, passing an empty array or the default value ([#15](https://github.com/getloopscale/loopzero-di/issues/15)).
- e15e154: `resolveAsync()` awaits the async `@PostConstruct` hook of a dependency that was not resolved yet. It used to resolve the dependencies of a class or factory synchronously first and threw `AsyncPostConstructInSyncResolveError` for such a dependency. On the async path every dependency now goes through `resolveAsync()` ([#17](https://github.com/getloopscale/loopzero-di/issues/17)).

## 0.2.2

### Patch Changes

- 7509e2b: Every decorator throws `ReflectMetadataMissingError` when `reflect-metadata` is not loaded, instead of `TypeError: Reflect.defineMetadata is not a function` at class definition ([#9](https://github.com/getloopscale/loopzero-di/issues/9)).
- 7509e2b: Registering a provider with an empty string token throws a `TypeError`, as the validation message already said, instead of accepting a blank token ([#7](https://github.com/getloopscale/loopzero-di/issues/7)).
- 7509e2b: `resolveAsync()` rejects a class whose required primitive or interface constructor parameter has no `@Inject()` token when an earlier parameter resolves asynchronously. It used to construct the instance with `undefined` in that parameter ([#5](https://github.com/getloopscale/loopzero-di/issues/5)).
- 7286b11: Registering a `useValue` provider with `Scope.REQUEST` or `Scope.TRANSIENT` throws a `TypeError` that names the token. The scope used to be dropped, so the value resolved outside any request and every request got the same object. `Scope.SINGLETON` and no scope are still accepted ([#12](https://github.com/getloopscale/loopzero-di/issues/12)).
- 7509e2b: Registering a subclass of an `@Injectable()` class throws `MissingInjectableError` unless the subclass carries `@Injectable()` itself. It used to register and then fail at resolve time with advice about `emitDecoratorMetadata` ([#11](https://github.com/getloopscale/loopzero-di/issues/11)).

## 0.2.1

### Patch Changes

- 22176e5: A `useExisting` alias resolves its target on every call instead of keeping the first instance it saw, so it returns the current request's instance of a `Scope.REQUEST` provider, and `resolveAsync()` reaches an async target through it ([#4](https://github.com/getloopscale/loopzero-di/issues/4)).
- 22176e5: A singleton that depends, directly or through other providers, on a `Scope.REQUEST` provider is cached per request, so each request gets a fresh instance instead of the one an earlier request disposed ([#10](https://github.com/getloopscale/loopzero-di/issues/10)).

## 0.2.0

### Minor Changes

- 7ac28f5: The oldest supported Node is 22.19. It was 22.12.

## [Unreleased]

### Deprecated

- The 16 agent keys in `METADATA_KEYS` (`SANDBOX`, `SUBAGENT`, `SQUAD`, `STEP`, `HITL`, `AUTO_SUMMARIZE`,
  `TOOL`, `WORKFLOW`, `EVAL`, `CRON`, `SUBSCRIPTION`, `AUTH`, `RETRIEVER`, `RERANKER`, `TEXT_SPLITTER`,
  `MEMORY_SCOPE`) are marked `@deprecated`. `loopzero-di-agent` owns them as `AGENT_METADATA_KEYS`.
  Values are unchanged; they are removed in the next major.

## 0.3.1

### Patch Changes

- 12e1f8a: The workspace declares `0.3.0`, the first release with `requestSeed`, so the `loopzero-di` peer range
  of `loopzero-di-agent` (`>=0.3.0 <0.4`) is satisfied by what the workspace installs. The release
  publishes 0.3.1.
- c03efc6: `Container.runInRequest(callback, { seed })` carries a per-request value, read with
  `container.requestSeed<T>()`. It throws `ScopeViolationError` outside a request and the new
  `MissingRequestSeedError` when the request was opened without a seed. Calls without options behave
  as before (getloopscale/loopzero-di#80).

## 0.2.1

### Patch Changes

- 8e59fec: Name an anonymous class `<anonymous>` in diagnostics instead of rendering nothing.

  Four call sites wrote a class name as `target.name ?? "<anonymous>"`, and that fallback could never
  fire: an anonymous class has `name === ""`, not an absent one, and `"" ?? x` is `""`. A consumer who
  passed a class expression read `Class  has no @Module() decorator.` — two spaces where the identity
  belongs, and nothing to search the codebase for. `MissingInjectableError`, `InvalidModuleError`, the
  `emitted as ...` hint in constructor-parameter diagnostics and the cycle labels in `analyze()` are
  all affected.

  `describeToken` in the same file had the check right all along (`name.length > 0`); the other sites
  had drifted from it. The knowledge now lives in one exported helper, `describeClassName`.

- 452d6ba: `analyze()` no longer drops a cycle when two classes share a name.

  `findCycles` de-duplicated cycles by the token's RENDERING rather than by the token, so two different
  classes with the same `name` produced the same key and the second cycle was discarded as a duplicate
  of the first. Two files each declaring `class Logger` and `class Service` was enough to trigger it, as
  was any two anonymous classes or any two symbol tokens: `analyze()` reported one cycle, and nothing
  said the other had been dropped. A consumer debugging a cyclic dependency fixed the loop they were
  shown and met the next one on the following run.

  Cycles are now keyed on an identity table. The rotation that makes the key independent of which node
  the walk entered on is unchanged.

All notable changes to `loopzero-di` are documented in this file.

The format is based on [Keep a Changelog](https://keepachangelog.com/en/1.1.0/),
and this project adheres to [Semantic Versioning](https://semver.org/spec/v2.0.0.html).

## [Unreleased]

### Fixed

- `analyze()` no longer drops a cycle when two classes share a name. Cycles were de-duplicated by the
  token's rendering rather than by the token, so two different classes called `Logger` keyed
  identically and the second cycle was discarded as a duplicate of the first — one cycle reported,
  and nothing to say the other existed. Two anonymous classes and two symbol tokens collided the same
  way. The key is built from an identity table now (#59).

- An anonymous class in an error message is now named `<anonymous>` instead of nothing at all.
  Four diagnostics rendered a class name as `target.name ?? "<anonymous>"`, and that fallback can
  never fire — an anonymous class has `name === ""`, not an absent one, so `??` passes the empty
  string straight through. A consumer who passed a class expression read `Class  has no @Module()
decorator.`, with two spaces where the identity belongs and nothing to search for. Affects
  `MissingInjectableError`, `InvalidModuleError`, the `emitted as ...` hint in the container's
  parameter diagnostics, and cycle labels in `analyze()` (#57).

### Added

- `describeClassName(target, fallback)` is exported alongside `describeToken`. The four sites above
  had each written their own version of "a class's display name, with a fallback"; `describeToken`
  was the only one that got it right, and now it is the only one that states it (#57).

## [0.2.0] - 2026-08-21

### Added

- Every published export now carries documentation an editor can show. Measured on the emitted
  declarations, 33/37 to 37/37. (#24)

- npm provenance is enabled again. It was switched off because npm refuses attestation for packages built from a private source repository; this one is public now, so published tarballs carry a sigstore attestation linking them to the commit and workflow that produced them.
- `@PostConstruct` is now called. The container invokes the marked method once the instance is built and every constructor dependency is injected — once per instance, so a SINGLETON initialises once however often it is resolved. An async hook is awaited by `resolveAsync`; `resolve()` cannot await one and throws `AsyncPostConstructInSyncResolveError` rather than return an object whose initialiser is still running (#5).
- `@PreDestroy` is now called, before `dispose()` when a class has both, and awaited if it returns a Promise. A class no longer needs a `dispose()` method to be torn down — declaring the hook is enough for the container to track it. A failing hook no longer stops the others; the failures arrive together as an `AggregateError` (#5).
- `AsyncPostConstructInSyncResolveError`, exported so consumers can catch it by type.

### Changed

- `repository`, `homepage` and `bugs` now point at `getloopscale/loopzero-di`. They pointed at `getloopscale/loopzero-sdk`, so every "Repository" and "Report issues" link on npm led to a project that does not host this package.
- The package description no longer names `loopzero-http-decorators`, which does not exist. The package is `loopzero-http`.
- The README no longer carries a Portuguese clause, and says plainly where `loopzero-http` ships from.
- JSDoc on the public surface no longer cites ADRs, audit findings, plan tasks or edge-case identifiers that exist in no repository a reader can reach. The rationale each citation stood for is now written inline, so it survives into the published type declarations.
- `Primary` now declares its parameter as a constructor type rather than `Function`. `Function` is the widest callable type there is, so it documented nothing and admitted values that are not classes. Any class you could already decorate still type-checks.

### Fixed

- **Breaking:** `container.dispose()` no longer tears down a value it was handed rather than built.
  A `useValue` with a `dispose()` method was being closed by the container even though the caller
  constructed it and still holds the reference — so a caller who closed their own pool, as every
  convention says they should, closed it twice. The rule is now ownership: the container tears down
  what it constructed (`useClass`, `useFactory`) and leaves alone what it was given. (#23)
- **Breaking:** an instance reached through `useExisting` is disposed once, not once per token that
  names it. An alias resolves to the same object by definition, and the container was tracking it
  again under the alias, so a resource behind two tokens was closed twice.
  Both were found while documenting the disposal contract: the docblock stated the ownership rule
  and the code did not implement it. Neither shape appeared in any of the eight disposal tests;
  five now cover them. (#23)
- `@Primary` and `@Qualifier` documented a resolution priority the container has never had. They record metadata and nothing else, and their JSDoc now says exactly that, with the working alternative alongside. Implementing them means holding several registrations per token — which is the cache key, the cycle-detection node identity and the disposal order — so it is a design decision rather than a missing branch, and it has not been made (#5).
- The English-only lint gate could not fail on an accented word. It split identifiers with an ASCII-only pattern before testing them for diacritics, so `não` became `n` and `o` and the diacritic tier was unreachable. Both tiers now work, verified by planting an accented identifier and watching the sweep turn red (#7).

## 0.1.1

### Patch Changes

- Add `METADATA_KEYS.SQUAD` (`"getloopscale:di:squad"`) and `METADATA_KEYS.STEP` (`"getloopscale:di:step"`) — new metadata keys backing the `@Squad()` and `@Step()` decorators in `loopzero-di-agent`. Shipped as a patch (additive values on the existing exported `METADATA_KEYS`) to keep `loopzero-di-agent` and the in-progress `loopzero-orm` (prerelease `0.1.0-next.1`) inside their `^0.1.0` peer range — a `minor` (`0.2.0`) would fall outside `^0.1.x` and force both dependents to `1.0.0`.

  Also: broke the `container.ts ↔ internal/module-loader.ts` type-only cycle — `loadModule` now depends on a narrow `ModuleRegistrar` interface from the leaf `types.ts` instead of the concrete `Container`. No behavior change; `Container` satisfies it structurally.

## [0.1.0] - 2026-05-31

> First GA release. Promotes `0.1.0-next.0` to stable with the single-flight Promise cache fix (shipped in `0.1.0-next.0`) plus the complexity refactors below. API contract preserved — no breaking changes from `0.1.0-next.0`.

### Changed

- Refactored `Container.constructClassWithAsyncFallback<T>` (complexity 18 → ≤10) via Extract Method: introduced 4 private helpers (`validateMetadata`, `handlePrimitiveParam`, `tryResolveSync`, `resolveAllAsync`). Behavior preserved; reflect-metadata error ordering + async-fallback semantics unchanged.
- Refactored `Container.fromFactoryProvider` (complexity 11 → ≤10) via Extract Method: introduced `tryResolveSyncDeps` private helper returning a discriminated union for sync/async dispatch.
- Removed redundant `export` on `MODULE_METADATA_KEY` (internal-only — never part of public surface).
- Parameter decorators were enabled in biome in the same pass, which is what let the container tests keep their `@Inject` annotations.

## [0.1.0-next.0] - 2026-05-29

### Added

- Initial release of `loopzero-di` — lightweight TypeScript dependency injection container.
- `Container` class with `register()` / `registerModule()` / `resolve()` / `resolveAsync()` / `analyze()` / `dispose()`.
- 5 decorators: `@Injectable()`, `@Inject(token)`, `@Optional()`, `@Module({...})` — NestJS-compatible API.
- 4 provider types: `useClass`, `useFactory`, `useValue`, `useExisting`.
- 3 lifecycle scopes: `SINGLETON` (default), `TRANSIENT`, `REQUEST` (via `AsyncLocalStorage`).
- Cycle detection at resolve-time the Promise-lock cache checks for a cycle before consulting the cache, which is what prevents an async deadlock.
- Cache cleanup on Promise rejection — transient factory failures do NOT poison the REQUEST cache.
- `runInRequest()` try/finally guarantees REQUEST instances are disposed even on callback throw.
- `validateClassProvider()` centralized validation — both declarative `providers: []` and imperative `register()` reject undecorated classes.
- Container freezes after first `resolve()`; `allowDynamicRegistration: true` opt-out for tests.
- Module loading with cycle detection (DFS), export validation at register-time, BFS-style transitive provider import.
- Typed errors: `TokenNotFoundError`, `CyclicDependencyError`, `AsyncProviderInSyncResolveError`, `ScopeViolationError`, `MissingInjectableError`, `ContainerDisposedError`, `ContainerFrozenError`, `InvalidModuleError`, `InvalidExportError`, `CyclicModuleImportError`, `ReflectMetadataMissingError`.
- Disposal lifecycle: `dispose()` calls `Symbol.asyncDispose` (preferred) or `dispose()` on each instance in reverse construction order; aggregates errors via `AggregateError`.
- Foundation for `loopzero-orm` and `loopzero-http`. Agent-first integration ships as the separate `loopzero-di-agent` package, with zero coupling.

### Bundle / Coverage

- Tests: 58 unit + integration tests passing. Coverage: 95.55% statements / 88.21% branches / 98.82% functions / 95.55% lines.
- Bundle: ESM 11.55 KB / CJS 11.32 KB (gzipped est.).
- Dual ESM + CJS, target Node 22.12+, dts emitted.

### Polyglot strategy

`loopzero-di` is **intentionally TS-only**. DI containers are intrinsically language-specific runtime constructs. The polyglot story for the loopzero ecosystem lives in the contract layer — `loopzero-orm` (schema export to JSON Schema and SQL migrations) and `loopzero-http` (OpenAPI 3.x emitted from `@Controller` decorators). Python/Go SDKs will be generated from those specs (Supabase/Appwrite pattern), NOT by porting the DI container.
