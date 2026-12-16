---
"loopzero-orm": patch
---

An error thrown by `loopzero-orm/schema-export` passes `instanceof` against `OrmError` and `OrmSchemaExportError` exported by `loopzero-orm`. The two entry points used to ship separate copies of the error classes ([#8](https://github.com/getloopscale/loopzero-di/issues/8)).
