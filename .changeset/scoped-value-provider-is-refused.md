---
"loopzero-di": patch
---

Registering a `useValue` provider with `Scope.REQUEST` or `Scope.TRANSIENT` throws a `TypeError` that names the token. The scope used to be dropped, so the value resolved outside any request and every request got the same object. `Scope.SINGLETON` and no scope are still accepted ([#12](https://github.com/getloopscale/loopzero-di/issues/12)).
