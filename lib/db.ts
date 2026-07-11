import mysql from "mysql2/promise";

// Singleton pool — reused across serverless function invocations within the same container
let pool: mysql.Pool | undefined;

export function getPool(): mysql.Pool {
  if (pool) return pool;

  const connectionString = process.env.DATABASE_URL;
  if (!connectionString) {
    throw new Error(
      "DATABASE_URL environment variable is not set. " +
      "Add it to .env.local (local) or Vercel Environment Variables (production)."
    );
  }

  // Enable SSL for any non-localhost connection (Railway, Aiven, PlanetScale, etc.)
  const isRemote =
    !connectionString.includes("localhost") &&
    !connectionString.includes("127.0.0.1");

  pool = mysql.createPool({
    uri: connectionString,
    waitForConnections: true,
    connectionLimit: 5,      // Conservative limit for Vercel serverless (shared across warm instances)
    queueLimit: 0,
    connectTimeout: 10000,   // 10 second connection timeout
    ssl: isRemote ? { rejectUnauthorized: false } : undefined,
  });

  return pool;
}

export async function query<T = any>(sql: string, params?: any[]): Promise<T> {
  const db = getPool();
  const [results] = await db.execute(sql, params);
  return results as T;
}