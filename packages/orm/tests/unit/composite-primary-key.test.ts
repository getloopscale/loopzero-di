import Database from "better-sqlite3";
import { drizzle } from "drizzle-orm/better-sqlite3";
import { primaryKey, sqliteTable, text } from "drizzle-orm/sqlite-core";
import { afterEach, beforeEach, describe, expect, it } from "vitest";
import { OrmConfigurationError } from "../../src/errors.js";
import { createRepository } from "../../src/repository.js";

const scoped = sqliteTable("scoped", { tenant: text().notNull(), id: text().notNull() }, (t) => ({
  pk: primaryKey({ columns: [t.tenant, t.id] }),
}));
const single = sqliteTable("single", { key: text("key").notNull(), name: text() }, (t) => ({
  pk: primaryKey({ columns: [t.key] }),
}));

let sqlite: Database.Database;
beforeEach(() => {
  sqlite = new Database(":memory:");
  sqlite.exec(
    "CREATE TABLE scoped(tenant TEXT NOT NULL, id TEXT NOT NULL, PRIMARY KEY(tenant, id));" +
      "INSERT INTO scoped VALUES ('a','1'),('b','1');" +
      "CREATE TABLE single(key TEXT NOT NULL PRIMARY KEY, name TEXT);" +
      "INSERT INTO single VALUES ('k1','one'),('k2','two');",
  );
});
afterEach(() => sqlite.close());

describe("a table whose primary key is declared on the table", () => {
  it("refuses a composite key instead of treating its id column as unique", () => {
    const db = drizzle(sqlite);
    expect(() => createRepository(db, scoped)).toThrow(OrmConfigurationError);
    expect(() => createRepository(db, scoped)).toThrow(/composite primary key \(tenant, id\)/);
    expect(sqlite.prepare("SELECT count(*) AS n FROM scoped").get()).toEqual({ n: 2 });
  });

  it("points a refused table at Drizzle, not at a method of the repository it refused", () => {
    let message = "";
    try {
      createRepository(drizzle(sqlite), scoped);
    } catch (error) {
      message = (error as Error).message;
    }
    expect(message).toMatch(/db\.select\(\)\.from\(table\)/);
    expect(message).not.toMatch(/repo\.query\(\)/);
  });

  it("addresses rows by a single-column key declared on the table", async () => {
    const repo = createRepository(drizzle(sqlite), single);
    await repo.delete("k1");
    expect(sqlite.prepare("SELECT key FROM single").all()).toEqual([{ key: "k2" }]);
  });
});
