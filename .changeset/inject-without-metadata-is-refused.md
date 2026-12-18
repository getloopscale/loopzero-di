---
"loopzero-di": patch
---

Resolving a class whose constructor carries `@Inject()` or `@Optional()` on a parameter that has no emitted `design:paramtypes` entry throws a `TypeError` naming the class and the parameter index. A rest parameter or a parameter with a default value is not counted by `Function.length`, so the container used to resolve such a class without the metadata and skip the explicit token, passing an empty array or the default value ([#15](https://github.com/getloopscale/loopzero-di/issues/15)).
