---
"loopzero-di": patch
---

`resolveAsync()` rejects a class whose required primitive or interface constructor parameter has no `@Inject()` token when an earlier parameter resolves asynchronously. It used to construct the instance with `undefined` in that parameter ([#5](https://github.com/getloopscale/loopzero-di/issues/5)).
