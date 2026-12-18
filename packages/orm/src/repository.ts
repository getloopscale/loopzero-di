import type { Column, InferInsertModel, InferSelectModel, SQL, Table } from "drizzle-orm";
import { eq, getTableColumns } from "drizzle-orm";
import { OrmConfigurationError, OrmValidationError } from "./errors.js";
import { fillAgentColumns } from "./internal/agent-column-filler.js";
import { getTxContext } from "./internal/tx-context.js";

interface DrizzleColumnMeta {
  primary?: boolean;
  isPrimaryKey?: boolean;
  primaryKey?: boolean;
  name?: string;
}

function resolveTableName(table: unknown): string {
  if (table === null || typeof table !== "object") return "<unknown>";
  const sym = (table as Record<symbol, unknown>)[Symbol.for("drizzle:Name")];
  if (typeof sym === "string") return sym;
  const inner = (table as { _?: { name?: string } })._;
  return inner?.name ?? "<unknown>";
}

const DRIZZLE_HINT = "Query it with Drizzle directly, for example db.select().from(table).";

/**
 * The columns of a primary key declared on the table (`primaryKey({ columns })` in the table's
 * extra config), by property name, or undefined when the table declares none.
 */
function tablePrimaryKeyColumns(
  table: Table,
  columns: Record<string, Column>,
): string[] | undefined {
  const t = table as unknown as Record<symbol, unknown>;
  const builder = t[Symbol.for("drizzle:ExtraConfigBuilder")];
  if (typeof builder !== "function") return undefined;
  const built = (builder as (c: unknown) => unknown)(t[Symbol.for("drizzle:ExtraConfigColumns")]);
  const entries = Array.isArray(built) ? built : Object.values((built ?? {}) as object);
  for (const entry of entries) {
    const name = (entry as { constructor?: { name?: string } })?.constructor?.name ?? "";
    const pkColumns = (entry as { columns?: unknown }).columns;
    if (!name.includes("PrimaryKey") || !Array.isArray(pkColumns)) continue;
    return pkColumns.map((col) => primaryKeyPropertyName(table, columns, col));
  }
  return undefined;
}

/**
 * The property name of one column of a table-level primary key. SQLite hands the extra config
 * the table's own column objects, but pg-core builds separate ones, so a column that is not the
 * same object is matched by its SQL name. Returning the SQL name itself would look up the wrong
 * property, or none, whenever the two names differ.
 */
function primaryKeyPropertyName(
  table: Table,
  columns: Record<string, Column>,
  col: unknown,
): string {
  const byIdentity = Object.entries(columns).find(([, c]) => c === col);
  if (byIdentity !== undefined) return byIdentity[0];
  const sqlName = (col as DrizzleColumnMeta | null)?.name;
  const byName = Object.entries(columns).find(
    ([, c]) => (c as unknown as DrizzleColumnMeta).name === sqlName,
  );
  if (byName !== undefined) return byName[0];
  throw new OrmConfigurationError(
    `Entity "${resolveTableName(table)}" declares a primary key on column "${String(sqlName)}", which is not one of its columns. ${DRIZZLE_HINT}`,
  );
}

function detectPrimaryKey(table: Table): { name: string; column: Column } {
  const columns = getTableColumns(table) as Record<string, Column>;
  const tableName = resolveTableName(table);
  const declared = tablePrimaryKeyColumns(table, columns);
  if (declared !== undefined && declared.length > 1) {
    throw new OrmConfigurationError(
      `Entity "${tableName}" has a composite primary key (${declared.join(", ")}). Repository addresses rows by one column, so it refuses this table. ${DRIZZLE_HINT}`,
    );
  }
  if (declared?.length === 1) {
    const name = declared[0] as string;
    return { name, column: columns[name] as Column };
  }
  for (const [colName, col] of Object.entries(columns)) {
    const meta = col as unknown as DrizzleColumnMeta;
    if (meta.primary === true || meta.isPrimaryKey === true || meta.primaryKey === true) {
      return { name: colName, column: col };
    }
  }
  if ("id" in columns) {
    return { name: "id", column: columns.id as Column };
  }
  throw new OrmConfigurationError(
    `Entity "${tableName}" has no primary key. Repository needs a single-column primary key, named "id" or marked .primaryKey(). ${DRIZZLE_HINT}`,
  );
}

function assertValidId(method: string, id: unknown): asserts id is string | number {
  if (id === undefined || id === null) {
    throw new OrmValidationError(
      `Repository.${method}: id is required and non-null (received ${id === null ? "null" : "undefined"}).`,
    );
  }
  if (typeof id === "string" && id.length === 0) {
    throw new OrmValidationError(
      `Repository.${method}: id is required and non-empty (received empty string).`,
    );
  }
  if (typeof id !== "string" && typeof id !== "number") {
    throw new OrmValidationError(
      `Repository.${method}: id must be string or number (received ${typeof id}).`,
    );
  }
}

interface DialectAwareDb {
  insert: (table: unknown) => {
    values: (v: unknown) => {
      returning?: () => Promise<unknown[]>;
      run?: () => unknown;
      get?: () => unknown;
    };
  };
  update: (table: unknown) => {
    set: (v: unknown) => {
      where: (w: unknown) => {
        returning?: () => Promise<unknown[]>;
        run?: () => unknown;
      };
    };
  };
  delete: (table: unknown) => {
    where: (w: unknown) => Promise<unknown> | { run?: () => unknown };
  };
  select: () => { from: (table: unknown) => unknown };
}

/**
 * CRUD over one Drizzle table, with the six methods most application code needs.
 *
 * Resolve one per table with {@link InjectRepository}, or build one directly with
 * {@link createRepository} when you want no container at all. Anything the six methods do not cover
 * is what `query()` is for: it hands back the Drizzle builder, so an arbitrary query stays possible
 * without this class growing a second query language.
 *
 * Two guards are deliberate. The constructor refuses a table with no primary key or with a
 * composite one, because every other method addresses rows by a single column. And `findById`, `update` and `delete` refuse an id that is
 * null, empty or not a string or number — a `DELETE` whose `WHERE` never matched anything usable
 * looks exactly like one that matched every row, and only afterwards.
 *
 * When an agent context is active (see {@link withAgentContext}) and the table declares the
 * matching columns, `insert` and `update` fill them in.
 */
export class Repository<T extends Table> {
  private readonly pkColumn: Column;
  private readonly pkName: string;
  private readonly tableName: string;

  constructor(
    private readonly defaultDb: unknown,
    private readonly table: T,
  ) {
    const pk = detectPrimaryKey(table);
    this.pkColumn = pk.column;
    this.pkName = pk.name;
    this.tableName = resolveTableName(table);
  }

  private get db(): DialectAwareDb {
    const tx = getTxContext();
    return (tx ?? this.defaultDb) as DialectAwareDb;
  }

  async findById(id: string | number): Promise<InferSelectModel<T> | null> {
    assertValidId("findById", id);
    // biome-ignore lint/suspicious/noExplicitAny: Drizzle generic chain — fluent query builder types are too complex to narrow at call site without importing internal Drizzle types
    const rows = (await (this.db.select().from(this.table) as any)
      .where(eq(this.pkColumn, id))
      .limit(1)) as unknown[];
    return (rows[0] as InferSelectModel<T>) ?? null;
  }

  async findMany(where?: SQL): Promise<InferSelectModel<T>[]> {
    // biome-ignore lint/suspicious/noExplicitAny: Drizzle generic chain — fluent query builder types are too complex to narrow at call site without importing internal Drizzle types
    const q = this.db.select().from(this.table) as any;
    const rows = (where ? await q.where(where) : await q) as unknown[];
    return rows as InferSelectModel<T>[];
  }

  async insert(values: InferInsertModel<T>): Promise<InferSelectModel<T>> {
    const filled = fillAgentColumns(this.table, values as Record<string, unknown>);
    // biome-ignore lint/suspicious/noExplicitAny: Drizzle generic chain — fluent query builder types are too complex to narrow at call site without importing internal Drizzle types
    const op = this.db.insert(this.table).values(filled) as any;
    if (typeof op.returning === "function") {
      const rows = (await op.returning()) as unknown[];
      const row = rows[0];
      if (row === undefined) {
        throw new OrmValidationError(
          `Repository.insert on "${this.tableName}" returned zero rows. Driver may not support .returning() (MySQL?). Use repo.query() with manual fetch for that dialect.`,
        );
      }
      return row as InferSelectModel<T>;
    }
    throw new OrmConfigurationError(
      `Repository.insert on "${this.tableName}": driver does not expose .returning(). v0.1 supports SQLite/Postgres. For MySQL, use repo.query() and manually fetch the inserted row.`,
    );
  }

  async update(
    id: string | number,
    patch: Partial<InferInsertModel<T>>,
  ): Promise<InferSelectModel<T>> {
    assertValidId("update", id);
    const filled = fillAgentColumns(this.table, patch as Record<string, unknown>);
    // Drizzle drops undefined values and throws a plain Error when none remain.
    if (Object.values(filled).every((value) => value === undefined)) {
      throw new OrmValidationError(
        `Repository.update on "${this.tableName}" id="${id}": the patch sets no column.`,
      );
    }
    // biome-ignore lint/suspicious/noExplicitAny: Drizzle generic chain — fluent query builder types are too complex to narrow at call site without importing internal Drizzle types
    const op = this.db.update(this.table).set(filled).where(eq(this.pkColumn, id)) as any;
    if (typeof op.returning === "function") {
      const rows = (await op.returning()) as unknown[];
      const row = rows[0];
      if (row === undefined) {
        throw new OrmValidationError(
          `Repository.update on "${this.tableName}" id="${id}": no row matched.`,
        );
      }
      return row as InferSelectModel<T>;
    }
    throw new OrmConfigurationError(
      `Repository.update on "${this.tableName}": driver does not expose .returning(). v0.1 supports SQLite/Postgres. For MySQL, use repo.query() and manually fetch.`,
    );
  }

  async delete(id: string | number): Promise<void> {
    assertValidId("delete", id);
    // biome-ignore lint/suspicious/noExplicitAny: Drizzle generic chain — fluent query builder types are too complex to narrow at call site without importing internal Drizzle types
    await (this.db.delete(this.table) as any).where(eq(this.pkColumn, id));
  }

  query() {
    return this.db.select().from(this.table);
  }

  /** @internal exposed for tests */
  get _primaryKeyName(): string {
    return this.pkName;
  }
}

/**
 * Non-DI factory for {@link Repository}. The `Repository` constructor is
 * already DI-free (`new Repository(db, table)`); this factory makes the non-DI
 * path explicit and discoverable, so consumers do NOT need `loopzero-di`,
 * decorators, or `reflect-metadata` for plain CRUD — only `@Transactional`
 * requires a bound DataSource. Works with any drizzle `db` (incl. better-sqlite3,
 * whose query builders are awaitable).
 *
 * @public
 */
export function createRepository<T extends Table>(db: unknown, table: T): Repository<T> {
  return new Repository(db, table);
}
