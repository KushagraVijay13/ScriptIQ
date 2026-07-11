import mysql from 'mysql2/promise';

let pool: mysql.Pool;

export function getPool() {
  if (!pool) {
    const connectionString = process.env.DATABASE_URL;
    if (!connectionString) {
      throw new Error("DATABASE_URL environment variable is missing in process.env");
    }
    
    // Serverless platforms like Vercel connecting to remote MySQL databases (e.g. TiDB, Aiven, PlanetScale)
    // usually require SSL connections. We enable SSL if specified in the URI or in production.
    const isSSL = connectionString.includes('sslmode=') || 
                  connectionString.includes('ssl=') || 
                  process.env.NODE_ENV === 'production';

    pool = mysql.createPool({
      uri: connectionString,
      waitForConnections: true,
      connectionLimit: 10,
      queueLimit: 0,
      ssl: isSSL ? { rejectUnauthorized: false } : undefined
    });
  }
  return pool;
}

export async function query<T = any>(sql: string, params?: any[]): Promise<T> {
  const db = getPool();
  const [results] = await db.execute(sql, params);
  return results as T;
}
