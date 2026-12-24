// Start een preview op http://localhost:3001 die elke wijziging direct toont.
// Gebruikt een eigen database met een kopie van de lokale rondetijden.
import { spawn, spawnSync } from "node:child_process";
import path from "node:path";
import { fileURLToPath } from "node:url";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const compose = ["compose", "-f", "docker-compose.dev.yml"];

function docker(args, options = {}) {
  return spawnSync("docker", args, { cwd: root, encoding: "utf8", maxBuffer: 256 * 1024 * 1024, ...options });
}

function previewSql(sql) {
  return docker([...compose, "exec", "-T", "db", "psql", "-q", "-U", "f1_preview", "-d", "f1_preview", "-v", "ON_ERROR_STOP=1", "-At"], {
    input: sql
  });
}

if (docker([...compose, "up", "-d", "--wait"], { stdio: "inherit" }).status !== 0) {
  console.error("De previewdatabase start niet. Draait Docker Desktop?");
  process.exit(1);
}

if (previewSql("select count(*) from lap_times;").stdout.trim() === "0") {
  const dump = docker([
    "exec", "f1-scoreboard-db", "sh", "-c",
    'pg_dump --clean --if-exists --no-owner --no-privileges -U "$POSTGRES_USER" "$POSTGRES_DB"'
  ]);

  if (dump.status === 0 && previewSql(dump.stdout).status === 0) {
    console.log("Rondetijden gekopieerd naar de previewdatabase.");
  } else {
    console.log("Geen rondetijden gekopieerd. De preview start met een lege database.");
  }
}

const DATABASE_URL = "postgresql://f1_preview:f1_preview@127.0.0.1:5434/f1_preview";
const migration = spawnSync(process.execPath, [path.join(root, "scripts/migrate.mjs")], {
  cwd: root,
  stdio: "inherit",
  env: { ...process.env, DATABASE_URL }
});

if (migration.status !== 0) {
  process.exit(1);
}

const next = spawn(
  process.execPath,
  [path.join(root, "node_modules/next/dist/bin/next"), "dev", "--hostname", "localhost", "--port", "3001"],
  {
    cwd: root,
    stdio: "inherit",
    env: {
      ...process.env,
      DATABASE_URL,
      ADMIN_SESSION_TOKEN: "alleen-voor-de-preview",
      APP_URL: "http://localhost:3001"
    }
  }
);

next.on("exit", (code) => process.exit(code ?? 0));
