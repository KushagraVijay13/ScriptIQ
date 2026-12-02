import { NextRequest, NextResponse } from "next/server";
import { query } from "@/lib/db";

export const dynamic = "force-dynamic";

function formatSqlDate(date: Date): string {
  return date.toISOString().slice(0, 19).replace("T", " ");
}

function escapeSqlString(value: string): string {
  return value
    .replace(/\\/g, "\\\\")
    .replace(/'/g, "''")
    .replace(/\r/g, "\\r")
    .replace(/\n/g, "\\n");
}

// GET: Fetch database details and stats
export async function GET() {
  try {
    const connectionUri = process.env.DATABASE_URL || "";
    let host = "Unknown";
    let dbName = "Unknown";

    try {
      const parsed = new URL(connectionUri);
      host = parsed.hostname || "localhost";
      dbName = parsed.pathname.replace(/^\//, "") || "Unknown";
    } catch {
      const match = connectionUri.match(/@([^:/]+)(?::(\d+))?\/([^?]+)/);
      if (match) {
        host = match[1];
        dbName = match[3];
      }
    }

    // 1. Get database size in MB
    const sizeRows = await query<any[]>(
      `SELECT 
        ROUND(SUM(data_length + index_length) / 1024 / 1024, 2) AS sizeMb
       FROM information_schema.tables 
       WHERE table_schema = DATABASE()`
    );
    const dbSizeMb =
      sizeRows && sizeRows.length > 0 && sizeRows[0].sizeMb != null
        ? parseFloat(sizeRows[0].sizeMb)
        : 0;

    // 2. Get list of tables, row counts and size
    const tables = await query<any[]>(
      `SELECT 
        table_name AS tableName, 
        table_rows AS tableRows, 
        ROUND((data_length + index_length) / 1024, 1) AS tableSizeKb
       FROM information_schema.tables 
       WHERE table_schema = DATABASE()
       ORDER BY (data_length + index_length) DESC`
    );

    const totalTables = tables.length;
    let totalRecords = 0;
    tables.forEach((t) => {
      totalRecords += parseInt(t.tableRows || 0, 10) || 0;
    });

    // 3. Storage estimates
    const storageUsed = dbSizeMb;
    const storageLimit = 500;
    const storageRemaining = Math.max(0, storageLimit - storageUsed);

    return NextResponse.json({
      dbName,
      host,
      status: "CONNECTED",
      totalTables,
      totalRecords,
      dbSizeMb,
      storageUsed,
      storageRemaining,
      tables,
    });
  } catch (error: any) {
    console.error("Database API GET error:", error);
    return NextResponse.json({ error: "Internal Server Error" }, { status: 500 });
  }
}

// POST: Backup database and download as SQL script (Pure SQL serialization)
export async function POST(req: NextRequest) {
  try {
    const forwarded = req.headers.get("x-forwarded-for");
    const ip = forwarded ? forwarded.split(",")[0].trim() : "127.0.0.1";

    // 1. Log backup action
    await query(
      "INSERT INTO AdminAuditLog (action, details, ipAddress) VALUES (?, ?, ?)",
      ["DATABASE_BACKUP", "Initiated database SQL backup", ip]
    );

    // 2. Fetch all tables
    const showTables = await query<any[]>("SHOW TABLES");
    let sqlDump = `-- ScriptIQ Database Backup\n`;
    sqlDump += `-- Date: ${new Date().toISOString()}\n`;
    sqlDump += `-- Host: ${process.env.DATABASE_URL ? "Remote" : "Local"}\n\n`;
    sqlDump += `SET FOREIGN_KEY_CHECKS=0;\n`;
    sqlDump += `SET SESSION sql_mode = CONCAT(@@sql_mode, ',ANSI_QUOTES');\n\n`;

    for (const tableObj of showTables) {
      const tableName = Object.values(tableObj)[0] as string;

      // Structure
      const createRows = await query<any[]>(`SHOW CREATE TABLE \`${tableName}\``);
      const createTableSql =
        createRows && createRows.length > 0 ? createRows[0]["Create Table"] : "";

      sqlDump += `-- Table structure for table \`${tableName}\`\n`;
      sqlDump += `DROP TABLE IF EXISTS \`${tableName}\`;\n`;
      if (createTableSql) {
        sqlDump += `${createTableSql};\n\n`;
      }

      // Data
      const rows = await query<any[]>(`SELECT * FROM \`${tableName}\``);
      if (rows && rows.length > 0) {
        sqlDump += `-- Dumping data for table \`${tableName}\`\n`;

        for (const row of rows) {
          const keys = Object.keys(row)
            .map((k) => `\`${k}\``)
            .join(", ");
          const values = Object.values(row)
            .map((val) => {
              if (val === null || val === undefined) return "NULL";
              if (val instanceof Date) return `'${formatSqlDate(val)}'`;
              if (typeof val === "object") return `'${escapeSqlString(JSON.stringify(val))}'`;
              if (typeof val === "string") return `'${escapeSqlString(val)}'`;
              if (typeof val === "boolean") return val ? "1" : "0";
              return String(val);
            })
            .join(", ");

          sqlDump += `INSERT INTO \`${tableName}\` (${keys}) VALUES (${values});\n`;
        }
        sqlDump += `\n`;
      }
    }

    sqlDump += `SET FOREIGN_KEY_CHECKS=1;\n`;

    // 3. Return the dump as file download response
    const filename = `scriptiq_backup_${new Date().toISOString().slice(0, 10)}.sql`;
    return new NextResponse(sqlDump, {
      status: 200,
      headers: {
        "Content-Type": "application/sql",
        "Content-Disposition": `attachment; filename="${filename}"`,
      },
    });
  } catch (error: any) {
    console.error("Database API POST (Backup) error:", error);
    return NextResponse.json({ error: "Failed to generate database backup" }, { status: 500 });
  }
}
