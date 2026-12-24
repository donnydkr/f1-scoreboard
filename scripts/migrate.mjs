// Voert nieuwe bestanden uit db/migrations/ één keer uit, op volgorde van naam.
// Draait bij elke start van de app-container. Bij een fout start de app niet.
import { readdirSync, readFileSync } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import pg from "pg";

const migrationsDir = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "../db/migrations");
const CONNECT_ATTEMPTS = 30;
const LOCK_ID = 20270312;

const env = process.env;
const config = env.DATABASE_URL
  ? { connectionString: env.DATABASE_URL }
  : {
      host: env.DATABASE_HOST || "localhost",
      port: Number(env.DATABASE_PORT || env.POSTGRES_PORT || 5432),
      database: env.POSTGRES_DB,
      user: env.POSTGRES_USER,
      password: env.POSTGRES_PASSWORD
    };

// Na een herstart van de laptop kan de database later klaar zijn dan de app.
async function connect() {
  for (let attempt = 1; ; attempt += 1) {
    const client = new pg.Client(config);

    try {
      await client.connect();
      return client;
    } catch (error) {
      await client.end().catch(() => {});

      if (attempt >= CONNECT_ATTEMPTS) {
        throw error;
      }

      await new Promise((resolve) => setTimeout(resolve, 1000));
    }
  }
}

async function migrate(client) {
  await client.query("select pg_advisory_lock($1)", [LOCK_ID]);
  await client.query(`
    create table if not exists schema_migrations (
      name text primary key,
      applied_at timestamptz not null default now()
    )
  `);

  const { rows } = await client.query("select name from schema_migrations");
  const applied = new Set(rows.map((row) => row.name));
  const pending = readdirSync(migrationsDir)
    .filter((name) => name.endsWith(".sql") && !applied.has(name))
    .sort();

  for (const name of pending) {
    try {
      await client.query("begin");
      await client.query(readFileSync(path.join(migrationsDir, name), "utf8"));
      await client.query("insert into schema_migrations (name) values ($1)", [name]);
      await client.query("commit");
      console.log(`Migratie uitgevoerd: ${name}`);
    } catch (error) {
      await client.query("rollback");
      throw new Error(`Migratie ${name} is mislukt en teruggedraaid: ${error.message}`);
    }
  }

  if (pending.length === 0) {
    console.log("Database is up-to-date.");
  }
}

let client;

try {
  client = await connect();
  await migrate(client);
} catch (error) {
  console.error(error.message || error);
  process.exitCode = 1;
} finally {
  await client?.end().catch(() => {});
}
