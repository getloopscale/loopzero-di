import { mkdir, mkdtemp, rm } from "node:fs/promises";
import { createRequire } from "node:module";
import { dirname, join } from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";
import { build, type Options } from "tsup";
import { afterAll, beforeAll, describe, expect, it } from "vitest";
import exportedConfig from "../../tsup.config.js";

// The package ships two entry points, `loopzero-orm` and `loopzero-orm/schema-export`. An error
// thrown by one has to pass `instanceof` against the classes exported by the other, which only
// holds when the build gives both entries ONE copy of `errors.ts`. The suite imports `src/`, where
// that is always true, so this test builds the package with its own tsup config and loads the
// output the way a consumer does.

type ErrorClass = abstract new (...args: never[]) => Error;
interface MainEntry {
  OrmError: ErrorClass;
  OrmSchemaExportError: ErrorClass;
}
interface SchemaExportEntry {
  exportSchema(table: unknown): unknown;
}

// The config is a single options object; `defineConfig` types its return as a wider union.
const tsupConfig = exportedConfig as Options;
const packageDir = join(dirname(fileURLToPath(import.meta.url)), "..", "..");
let outDir = "";

/** A sqlite table whose only column has a type the exporter cannot map. */
async function unmappedTable(): Promise<unknown> {
  const { customType, sqliteTable } = await import("drizzle-orm/sqlite-core");
  const opaque = customType<{ data: unknown }>({ dataType: () => "opaque" });
  return sqliteTable("t", { x: opaque("x") });
}

function thrownBy(fn: () => unknown): unknown {
  try {
    fn();
  } catch (error) {
    return error;
  }
  throw new Error("expected exportSchema to throw");
}

beforeAll(async () => {
  // Under node_modules so the externals (drizzle-orm, loopzero-di) resolve from the output.
  const cacheDir = join(packageDir, "node_modules", ".cache");
  await mkdir(cacheDir, { recursive: true });
  outDir = await mkdtemp(join(cacheDir, "built-entries-"));
  await build({
    ...tsupConfig,
    config: false,
    outDir,
    dts: false,
    sourcemap: false,
    silent: true,
    entry: Object.fromEntries(
      Object.entries(tsupConfig.entry as Record<string, string>).map(([name, path]) => [
        name,
        join(packageDir, path),
      ]),
    ),
  });
}, 60_000);

afterAll(async () => {
  if (outDir !== "") await rm(outDir, { recursive: true, force: true });
});

describe("built entry points share the error classes", () => {
  it("an ESM schema export error is an instance of the classes the main entry exports", async () => {
    const main = (await import(pathToFileURL(join(outDir, "index.js")).href)) as MainEntry;
    const schema = (await import(
      pathToFileURL(join(outDir, "schema-export.js")).href
    )) as SchemaExportEntry;
    const table = await unmappedTable();

    const error = thrownBy(() => schema.exportSchema(table));

    expect(error).toBeInstanceOf(main.OrmSchemaExportError);
    expect(error).toBeInstanceOf(main.OrmError);
  });

  it("a CommonJS schema export error is an instance of the classes the main entry exports", async () => {
    const require = createRequire(join(outDir, "index.cjs"));
    const main = require("./index.cjs") as MainEntry;
    const schema = require("./schema-export.cjs") as SchemaExportEntry;
    const table = await unmappedTable();

    const error = thrownBy(() => schema.exportSchema(table));

    expect(error).toBeInstanceOf(main.OrmSchemaExportError);
    expect(error).toBeInstanceOf(main.OrmError);
  });
});
