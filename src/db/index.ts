import postgres from "postgres";
import { drizzle } from "drizzle-orm/postgres-js";
import { sql } from "drizzle-orm";
import { scenarios } from "./schema";

function connect() {
  const uri = process.env.DATABASE_URL;
  if (!uri) throw Error("Missing database configuration");
  return drizzle(
    postgres(uri, {
      prepare: false,
      max: 1,
      idle_timeout: 15,
      connect_timeout: 5,
      ssl: "require",
    }),
  );
}
let db: ReturnType<typeof connect> | undefined;
type Tx = Parameters<
  Parameters<ReturnType<typeof connect>["transaction"]>[0]
>[0];

export async function scoped<T>(
  owner: string,
  link: string,
  run: (tx: Tx) => Promise<T>,
) {
  db ??= connect();
  return db.transaction(async (tx) => {
    await tx.execute(sql`set local role cloudwise_app`);
    await tx.execute(
      sql`select set_config('cloudwise.owner',${owner},true), set_config('cloudwise.link',${link},true)`,
    );
    return run(tx);
  });
}
export async function checkDatabaseHealth() {
  if (!process.env.DATABASE_URL) return { status: "unconfigured" };
  const start = Date.now();
  try {
    await scoped("", "", (tx) =>
      tx.select({ id: scenarios.id }).from(scenarios).limit(0),
    );
    return { status: "connected", latencyMs: Date.now() - start };
  } catch {
    return { status: "error" };
  }
}
