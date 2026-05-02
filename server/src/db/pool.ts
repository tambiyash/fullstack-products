import "dotenv/config";
import pg from "pg";
import { parse } from "pg-connection-string";

const { Pool } = pg;

function requiredDatabaseUrl(): string {
  const url = process.env.DATABASE_URL;
  if (!url) {
    throw new Error(
      "DATABASE_URL is not set. Copy server/.env.example to server/.env and configure Postgres."
    );
  }
  return url;
}

/** Postgres SCRAM auth requires `password` to be a string; `pg` can otherwise pass `undefined`. */
function poolOptionsFromDatabaseUrl(url: string): pg.PoolConfig {
  const parsed = parse(url);
  return {
    user: parsed.user,
    password:
      parsed.password === undefined || parsed.password === null
        ? ""
        : String(parsed.password),
    host: parsed.host ?? undefined,
    port: parsed.port != null ? Number(parsed.port) : undefined,
    database: parsed.database ?? undefined,
    ssl: parsed.ssl as pg.PoolConfig["ssl"],
  };
}

export const pool = new Pool(poolOptionsFromDatabaseUrl(requiredDatabaseUrl()));
