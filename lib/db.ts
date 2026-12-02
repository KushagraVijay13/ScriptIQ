import mysql from "mysql2/promise";
import fs from "fs";
import path from "path";

// Singleton pool — reused across serverless function invocations within the same container
let pool: mysql.Pool | undefined;

function parseBooleanEnv(value: string | undefined): boolean | undefined {
  if (!value) return undefined;

  const normalized = value.trim().toLowerCase();
  if (["1", "true", "yes", "on"].includes(normalized)) return true;
  if (["0", "false", "no", "off"].includes(normalized)) return false;

  return undefined;
}

function normalizeConnectionUri(connectionString: string): {
  uri: string;
  sslModeFromUri?: string;
  hostname?: string;
} {
  try {
    const parsed = new URL(connectionString);
    const sslModeFromUri =
      parsed.searchParams.get("ssl-mode") ??
      parsed.searchParams.get("sslmode") ??
      undefined;

    // Strip ssl-mode / sslmode so mysql2 does not warn on unknown connection options
    parsed.searchParams.delete("ssl-mode");
    parsed.searchParams.delete("sslmode");

    return {
      uri: parsed.toString(),
      sslModeFromUri: sslModeFromUri?.trim().toUpperCase(),
      hostname: parsed.hostname,
    };
  } catch {
    return { uri: connectionString };
  }
}

function resolveCaCertificate(): string | undefined {
  const caFromBase64 = process.env.DATABASE_SSL_CA_BASE64?.trim();
  if (caFromBase64) {
    return Buffer.from(caFromBase64, "base64").toString("utf8");
  }

  const caFromPem = process.env.DATABASE_SSL_CA?.trim();
  if (caFromPem) {
    return caFromPem.replace(/\\n/g, "\n");
  }

  const caPath = process.env.DATABASE_SSL_CA_PATH?.trim();
  if (caPath) {
    const resolved = path.isAbsolute(caPath)
      ? caPath
      : path.resolve(process.cwd(), caPath);
    if (fs.existsSync(resolved)) {
      return fs.readFileSync(resolved, "utf8");
    }
  }

  return undefined;
}

function buildSslConfig(
  connectionString: string,
  sslModeFromUri?: string,
  hostname?: string
): mysql.PoolOptions["ssl"] {
  const isLocal =
    hostname === "localhost" ||
    hostname === "127.0.0.1" ||
    connectionString.includes("localhost") ||
    connectionString.includes("127.0.0.1");

  const sslDisabledInUri = sslModeFromUri === "DISABLED";
  const sslRequiredInUri =
    sslModeFromUri === "REQUIRED" ||
    sslModeFromUri === "VERIFY_CA" ||
    sslModeFromUri === "VERIFY_IDENTITY";

  const sslEnabled =
    parseBooleanEnv(process.env.DATABASE_SSL) ??
    (sslDisabledInUri ? false : sslRequiredInUri || !isLocal);

  if (!sslEnabled) {
    return undefined;
  }

  const ca = resolveCaCertificate();

  const rejectUnauthorized =
    parseBooleanEnv(process.env.DATABASE_SSL_REJECT_UNAUTHORIZED) ??
    Boolean(ca);

  return ca ? { ca, rejectUnauthorized } : { rejectUnauthorized };
}

export function getPool(): mysql.Pool {
  if (pool) return pool;

  const connectionString = process.env.DATABASE_URL;
  if (!connectionString) {
    throw new Error(
      "DATABASE_URL environment variable is not set. " +
      "Add it to .env.local (local) or Vercel Environment Variables (production)."
    );
  }

  const { uri, sslModeFromUri, hostname } = normalizeConnectionUri(connectionString);

  pool = mysql.createPool({
    uri,
    waitForConnections: true,
    connectionLimit: 5, // Conservative limit for Vercel serverless (shared across warm instances)
    queueLimit: 0,
    connectTimeout: 10000, // 10 second connection timeout
    ssl: buildSslConfig(connectionString, sslModeFromUri, hostname),
  });

  return pool;
}

export async function query<T = any>(sql: string, params?: any[]): Promise<T> {
  const db = getPool();
  const [results] = await db.execute(sql, params);
  return results as T;
}
