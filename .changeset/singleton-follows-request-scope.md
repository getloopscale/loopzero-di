---
"loopzero-di": patch
---

A singleton that depends, directly or through other providers, on a `Scope.REQUEST` provider is cached per request, so each request gets a fresh instance instead of the one an earlier request disposed ([#10](https://github.com/getloopscale/loopzero-di/issues/10)).
