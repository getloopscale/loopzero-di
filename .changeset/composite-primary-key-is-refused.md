---
"loopzero-orm": patch
---

`Repository` reads a primary key declared on the table with `primaryKey({ columns })`. It refuses a composite key in the constructor, as it refuses a table with no key, instead of addressing rows by the `id` column alone, and both errors point to Drizzle instead of `repo.query()`, which the refused constructor made unreachable ([#6](https://github.com/getloopscale/loopzero-di/issues/6)).
