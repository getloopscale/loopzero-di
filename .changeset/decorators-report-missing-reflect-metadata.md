---
"loopzero-di": patch
---

Every decorator throws `ReflectMetadataMissingError` when `reflect-metadata` is not loaded, instead of `TypeError: Reflect.defineMetadata is not a function` at class definition ([#9](https://github.com/getloopscale/loopzero-di/issues/9)).
