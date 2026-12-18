---
"loopzero-di": patch
---

`resolveAsync()` awaits the async `@PostConstruct` hook of a dependency that was not resolved yet. It used to resolve the dependencies of a class or factory synchronously first and threw `AsyncPostConstructInSyncResolveError` for such a dependency. On the async path every dependency now goes through `resolveAsync()` ([#17](https://github.com/getloopscale/loopzero-di/issues/17)).
