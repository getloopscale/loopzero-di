# Changelog

## 0.2.1

### Patch Changes

- 887f855: The JSDoc of the deprecated decorators no longer says that a runtime in `loopzero-sdk` acts on their metadata, or that the container builds a squad from `@Squad`. Nothing reads that metadata. `@Subscription` now points to `subscribe` from `loopzero-sdk/subscription`, which a caller has to call to receive events, and `@Workflow` names `buildWorkflow` as what reads it ([#13](https://github.com/getloopscale/loopzero-di/issues/13)).

## 0.2.0

### Minor Changes

- 7ac28f5: The oldest supported Node is 22.19. It was 22.12.

## 0.7.0

### Minor Changes

- 47a9e1b: `loopzero-di-agent` owns its metadata keys (`AGENT_METADATA_KEYS`, same strings as before) and marks
  the fourteen decorators nothing reads, with their `read*Metadata` functions, `@deprecated`. Nothing is
  removed; `@Workflow` and `@Step` are unchanged (getloopscale/loopzero-di#82).

## 0.6.0

### Minor Changes

- c1326ba: Add `createAgentBoundary({ factory })`, whose `withAgent(seed, work)` opens a request scope seeded
  with `seed`, builds one agent from it and disposes it when `work` settles. `createAgentProvider`
  gains a seeded form (`factory: (seed) => ...` with a `container`). The `loopzero-di` peer range is
  now `>=0.3.0 <0.4`, the first release with `requestSeed` (getloopscale/loopzero-di#81).

## 0.5.0

### Minor Changes

- 1e880aa: The `loopzero-sdk` peer range admits the published `latest`. `>=4.0.1 <5` excluded `5.9.0`, so the
  dependency gate counted this package among those a release would strand
  (getloopscale/shared-workflows#64).

  **Both ends were installed and run, not reasoned about from a changelog:**

  | sdk                                                  | typecheck | suite                 |
  | ---------------------------------------------------- | --------- | --------------------- |
  | 4.0.1 — the declared floor, previously untested here | clean     | 118 passed, 2 skipped |
  | 5.9.0 — the published latest                         | clean     | 118 passed, 2 skipped |

  No code changed: the two imports this package makes — `loopzero-sdk` and `loopzero-sdk/workflow` —
  resolve identically across the major.

  A clean consumer install of this package's tarball with `loopzero-sdk@5.9.0` reports no `ERESOLVE`
  and resolves **one** copy of the sdk. That check is here because widening a peer range is how
  `loopzero-studio` ended up with two copies in a consumer's tree, and a range that installs is not the
  same claim as a range that installs once.

### Patch Changes

- e3f55b2: The README states what the decorators do and what reads them, because the export list reads like a
  promise that something runs them (getloopscale/loopzero-di#70).

  `@Tool`, `@SubAgent`, `@Squad`, `@Workflow`, `@Step`, `@Cron`, `@Hitl`, `@Retriever`, `@Reranker`
  and their siblings write metadata onto a class and nothing else. The split is deliberate — a
  declaration and the runtime that acts on it version independently — but a consumer reading the
  exports has no way to learn that, and reasonably concludes `@Workflow` executes something.

  Measured across every repository in this ecosystem, excluding `node_modules`: **no consumer outside
  this package reads any of the readers, `loopzero-sdk` included.** Inside it, `workflow-builder.ts`
  reads `readStepMetadata` and `readWorkflowMetadata`; the other fourteen readers have no consumer
  anywhere. The issue reported zero readers in total — the two in `workflow-builder.ts` are the
  refinement, and they matter because the docblock in `decorators/tool.ts` says _"nothing in this
  package acts on it"_, which is true of `@Tool` and not of `@Workflow`.

  Nothing is retired and no behaviour changes. A declaration surface waiting for a consumer is a fine
  thing to be, stated; the README now says which one it is, and points at `AgentBuilder` for someone
  choosing an authoring surface that executes today.

  `tests/decorator-consumers.test.ts` keeps the table honest in both directions: wiring a reader fails
  until the table names it, and naming a decorator the code does not read fails too. Both were proven
  by breaking them — the first assertion was written against the whole README, passed with a reader
  wired, and was rewritten to read the table row.

## 0.4.0

### Minor Changes

- 33670b7: Realign the `loopzero-sdk` peer with the SDK this package actually imports.

  **Install-contract break.** `loopzero-sdk` moves from `^1.3.0` to `>=4.0.1 <5`. An app pinned below
  4 stops satisfying the peer. Minor bump because the version is still 0.x, where minor is the
  breaking slot.

  The old range described nothing that existed. `src/workflow-builder.ts` imports
  `loopzero-sdk/workflow` at runtime, the package is developed and tested against the modern SDK, and
  the published SDK has been on 4.x for months — so `npm i loopzero-di-agent loopzero-sdk@^4` ended in
  `ERESOLVE`, and pnpm users got a peer warning for a combination that was never supported.
  (getloopscale/loopzero-di#40)

  Verified at both ends of the new range: the suite passes against 4.0.1 and against 4.57.0. The
  `loopzero-sdk` devDependency moves to `^4.57.0` for the same reason the range went stale unnoticed —
  CI was resolving 1.x, compiling against it, and going green on a combination no consumer installs.

### Patch Changes

- 5bb0600: The `loopzero-di` peer range no longer promises a version in which the package does not work.

  It declared `^0.1.0-next.0 || ^0.2.0`, and the lowest resolvable version of that is `0.1.0`, which **does not export
  `METADATA_KEYS`**, a symbol that `src/` imports. A consumer that resolved to 0.1.0 installed
  without error and broke in the decorators.

  Measured version by version before writing the new range: `0.1.0` lacks the symbol, `0.1.1` has it,
  `0.2.0` has it. The range is now `>=0.1.1 <0.3`, which is what the suite proves.

  Found by the dep-check leg `suite at the bottom of every declared range`, which installs the lowest version
  of each declared range and runs the tests against it: 31 failed. It is the only way a false lower bound
  can surface: nothing else in CI installs the minimum version.

All notable changes to `loopzero-di-agent` are documented in this file.

The format is based on [Keep a Changelog](https://keepachangelog.com/en/1.1.0/),
and this project adheres to [Semantic Versioning](https://semver.org/spec/v2.0.0.html).

## [Unreleased]

### Deprecated

- The fourteen decorators nothing reads (`@Auth`, `@AutoSummarize`, `@Cron`, `@EvalDecorator`, `@Hitl`,
  `@MemoryScopeDecorator`, `@Reranker`, `@Retriever`, `@Squad`, `@SubAgent`, `@Subscription`,
  `@TextSplitter`, `@Tool`, `@UseSandbox`) and their `read*Metadata` functions. Nothing is removed and
  behaviour is unchanged. `@Workflow` and `@Step` are not deprecated. (#82)

### Added

- `AGENT_METADATA_KEYS`: the agent metadata keys, owned by this package with the same string values
  `loopzero-di` has, so metadata written by an older install still reads. (#82)

### Fixed

- Installing this package next to the `loopzero-sdk` it actually needs no longer fails. The declared
  peer range was `^1.3.0` while the package imports `loopzero-sdk/workflow` at runtime and the SDK
  has been on 4.x for months, so `npm i loopzero-di-agent loopzero-sdk@^4` ended in `ERESOLVE` and
  pnpm users got a peer warning for a combination that was never supported. The range is now
  `>=4.0.1 <5`, verified at both ends: the suite passes against 4.0.1 and against 4.57.0. (#40)

## [0.3.0] - 2026-08-21

### Added

- Every published export now carries documentation an editor can show. Measured on the emitted
  declarations, 16/56 to 56/56. Each decorator now states the thing a reader cannot infer from its
  signature: this package records metadata and nothing here acts on it — the runtime that
  does lives in `loopzero-sdk`. (#24)

- npm provenance is enabled again. It was switched off because npm refuses attestation for packages built from a private source repository; this one is public now, so published tarballs carry a sigstore attestation linking them to the commit and workflow that produced them.
- `DecoratedClass` — the constructor type the decorator reader helpers accept, exported so consumers can name it.

### Changed

- The peer range on `loopzero-di` accepts `^0.2.0` alongside `^0.1.0-next.0`. `loopzero-di`
  ships breaking disposal fixes as `0.2.0`, which falls outside the old range; without this,
  installing both current versions would report an unmet peer dependency, and the release
  tooling would force this package to `1.0.0` to express the incompatibility. Nothing here
  uses the behaviour that changed — the decorators record metadata and the container never
  disposed anything this package registers. (#20)
- `repository`, `homepage` and `bugs` now point at `getloopscale/loopzero-di`. They pointed at `getloopscale/loopzero-sdk`, so every "Repository" and "Report issues" link on npm led to a project that does not host this package.
- `readAuthMetadata`, `readEvalDecoratorMetadata` and `readWorkflowMetadata` now declare their parameter as `DecoratedClass` rather than `Function`. `Function` is the widest callable type there is, so it documented nothing and admitted values that are not classes. Any class you already passed still type-checks.
- JSDoc and comments no longer cite plan tasks or edge-case identifiers that exist in no repository a reader can reach.
- **Breaking:** `readCronMetadata` and `readHitlMetadata` return a `ReadonlyMap` keyed by method name instead of a single object or `undefined`. `@Cron` and `@Hitl` kept one object per class, so decorating a second method silently discarded the first — a class with two scheduled routines quietly lost one. Both now accumulate per method, like the other fourteen decorators. Migration: `readCronMetadata(C)?.schedule` becomes `readCronMetadata(C).get("methodName")?.schedule`, and an undecorated class yields an empty map rather than `undefined` (#6).

## 0.2.0

### Minor Changes

- Decorator-driven agent-team + workflow authoring (own identity — composition over a new engine).

  - **`@Squad(metadata)`** property decorator + `readSquadMetadata` — declarative sequential agent team backed by `loopzero-di` `METADATA_KEYS.SQUAD`.
  - **`@Step(metadata?)`** method decorator + `readStepMetadata` (`{ after?, name? }`) backed by `METADATA_KEYS.STEP`.
  - **`buildWorkflow(instance)`** — compiles a class decorated with `@Step` into a `loopzero-sdk` `Workflow` (topological order by `after`; validates no-steps / unknown-after / cycle). No new runtime engine — composes `loopzero-sdk/workflow`.

  First npm publish of these decorators (`0.1.0` on npm is the scaffold).

## [0.1.0] - 2026-05-31

> First GA release. Promotes `0.1.0-next.0` to stable. API contract preserved — no breaking changes from `0.1.0-next.0`.

### Changed

- Removed obsolete `// biome-ignore lint/correctness/noUnusedVariables` directives from `tests/{analyze-graph,async-resolution,container-core,inject-agent,integration/real-agent}.test.ts`. They were flagged as `suppressions/unused` after the workspace enabled `javascript.parser.unsafeParameterDecoratorsEnabled` in `biome.json`.
- Dropped the unused `@vitest/coverage-v8` devDependency.

## [0.1.0-next.0] - 2026-05-29

### Added

- Initial release of `loopzero-di-agent` — agent-first DI integration for `loopzero-di`.
- `@InjectAgent()` parameter decorator (sugar over `@Inject(AGENT_TOKEN)`).
- `createAgentProvider({ factory, scope? })` helper producing a `FactoryProvider` with default `Scope.REQUEST`.
- `AGENT_TOKEN` exported constant for advanced wiring (custom providers under the same token).

### Validation

- 5 unit tests with mock Agent + 2 real-LLM integration tests (env-gated by `OPENROUTER_API_KEY`). Real-LLM run validated against OpenRouter (`openai/gpt-4o-mini`) — 800ms end-to-end.

### Peer dependencies

- `loopzero-di` `workspace:^` (kept in lockstep — Changesets `linked` config).
- `loopzero-sdk` `workspace:^` (the actual Agent runtime).
- `reflect-metadata` `^0.2.0` (transitive via `loopzero-di`).
