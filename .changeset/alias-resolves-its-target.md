---
"loopzero-di": patch
---

A `useExisting` alias resolves its target on every call instead of keeping the first instance it saw, so it returns the current request's instance of a `Scope.REQUEST` provider, and `resolveAsync()` reaches an async target through it ([#4](https://github.com/getloopscale/loopzero-di/issues/4)).
