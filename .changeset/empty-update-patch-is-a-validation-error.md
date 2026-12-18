---
"loopzero-orm": patch
---

`Repository.update()` rejects a patch that sets no column with `OrmValidationError`, before any SQL runs. An empty patch, one whose every value is `undefined`, or one the agent context did not fill used to reach Drizzle, which threw a plain `Error: No values to set` that a `catch` on `OrmError` missed ([#18](https://github.com/getloopscale/loopzero-di/issues/18)).
