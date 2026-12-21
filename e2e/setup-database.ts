import "dotenv/config";
import type { FullConfig } from "@playwright/test";
import { readdir, readFile } from "node:fs/promises";
import { Client } from "pg";

export default async function setupDatabase({ metadata }: FullConfig) {
  const { schema } = metadata;
  if (!/^repro_e2e_[a-f0-9]{32}$/.test(schema) || !process.env.DATABASE_URL) {
    throw new Error("Playwright requires DATABASE_URL and an isolated test schema.");
  }
  const db = new Client({ connectionString: process.env.DATABASE_URL });
  await db.connect();
  try {
    await db.query("BEGIN");
    await db.query(`CREATE SCHEMA "${schema}"`);
    await db.query(`SET LOCAL search_path TO "${schema}"`);
    const migrations = await readdir("prisma/migrations", { withFileTypes: true });
    for (const name of migrations.filter(entry => entry.isDirectory()).map(entry => entry.name).sort()) {
      await db.query(await readFile(`prisma/migrations/${name}/migration.sql`, "utf8"));
    }
    await db.query(await readFile("e2e/sessions.sql", "utf8"));
    await db.query("COMMIT");
  } finally {
    await db.end();
  }

  return async () => {
    const cleanup = new Client({ connectionString: process.env.DATABASE_URL });
    await cleanup.connect();
    try {
      await cleanup.query(`DROP SCHEMA "${schema}" CASCADE`);
    } finally {
      await cleanup.end();
    }
  };
}
