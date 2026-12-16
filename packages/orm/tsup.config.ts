import { defineConfig } from "tsup";

export default defineConfig({
  entry: {
    index: "src/index.ts",
    "schema-export": "src/schema-export.ts",
  },
  format: ["esm", "cjs"],
  dts: true,
  sourcemap: true,
  clean: true,
  treeshake: true,
  // Both entries import errors.ts. Without splitting each bundle gets its own copy of the error
  // classes, and an error thrown by one entry fails instanceof against the other's exports.
  splitting: true,
  outDir: "dist",
  target: "node22",
  platform: "node",
  external: ["reflect-metadata", "drizzle-orm", "drizzle-kit", "loopzero-di"],
});
