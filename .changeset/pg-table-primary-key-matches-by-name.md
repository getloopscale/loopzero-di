---
"loopzero-orm": patch
---

`Repository` finds a single-column primary key declared on a PostgreSQL table with `primaryKey({ columns })`. pg-core passes the table config its own column objects, the match by object identity failed, and the repository looked the key up by its SQL name as if it were a property name. `delete()` then filtered on an unrelated column whose property carried that name, or built `where  = $1` when none did ([#16](https://github.com/getloopscale/loopzero-di/issues/16)).
