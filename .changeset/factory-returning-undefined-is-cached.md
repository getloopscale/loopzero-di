---
"loopzero-di": patch
---

A singleton factory that returns or resolves to `undefined` runs once. The container read a cached `undefined` as a miss and called the factory again on every `resolve()` and `resolveAsync()`, repeating its side effects ([#14](https://github.com/getloopscale/loopzero-di/issues/14)).
