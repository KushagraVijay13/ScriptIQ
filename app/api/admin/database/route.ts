import { NextRequest, NextResponse } from "next/server";
import { query, getPool } from "@/lib/db";

// GET: Fetch database details and stats
export async function GET(req: NextRequest) {
  try {
    const pool = getPool();
    // Extract host and database name from connection details
    // mysql2 Pool configuration stores connection config in pool.checkSeconds etc. or we can extract it from URI
    const connectionUri = process.env.DATABASE_URL || "";
    let host = "Unknown";
    let dbName = "Unknown";
    
    try {
      const match = connectionUri.match(/@([^:/]+)(?::(\d+))?\/([^?]+)/);
      if (match) {
        host = match[1];
        dbName = match[3];
      } else {
        // Fallback for simple localhost URIs
        const localMatch = connectionUri.match(/\/([^?\/]+)$/);
        if (localMatch) {
          dbName = localMatch[1];
          host = "localhost";
        }
      }
    } catch (e) {}

    // 1. Get database size in MB
    const [sizeResult] = await query<any[]>(
      `SELECT 
        ROUND(SUM(data_length + index_length) / 1024 / 1024, 2) AS sizeMb
       FROM information_schema.tables 
       WHERE table_schema = DATABASE()`
    );
    const dbSizeMb = sizeResult && sizeResult.length > 0 ? parseFloat(sizeResult[0].sizeMb) : 0;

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
    tables.forEach(t => {
      totalRecords += parseInt(t.tableRows || 0);
    });

    // 3. Storage estimates (e.g. Railway free tier standard limits)
    const storageUsed = dbSizeMb;
    const storageLimit = 500; // 500 MB mock limit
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
      tables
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
    sqlDump += `SET FOREIGN_KEY_CHECKS=0;\n\n`;

    for (let tableObj of showTables) {
      const tableName = Object.values(tableObj)[0] as string;

      // Structure
      const [createResult] = await query<any[]>(`SHOW CREATE TABLE \`${tableName}\``);
      const createTableSql = createResult && createResult.length > 0 ? createResult[0]["Create Table"] : "";
      
      sqlDump += `-- Table structure for table \`${tableName}\`\n`;
      sqlDump += `DROP TABLE IF EXISTS \`${tableName}\`;\n`;
      sqlDump += `${createTableSql};\n\n`;

      // Data
      const rows = await query<any[]>(`SELECT * FROM \`${tableName}\``);
      if (rows && rows.length > 0) {
        sqlDump += `-- Dumping data for table \`${tableName}\`\n`;
        
        for (let row of rows) {
          const keys = Object.keys(row).map(k => `\`${k}\``).join(", ");
          const values = Object.values(row).map(val => {
            if (val === null) return "NULL";
            if (typeof val === "object") return `'${JSON.stringify(val).replace(/'/g, "''")}'`;
            if (typeof val === "string") return `'${val.replace(/'/g, "''").replace(/\\/g, "\\\\")}'`;
            return val;
          }).join(", ");

          sqlDump += `INSERT INTO \`${tableName}\` (${keys}) VALUES (${values});\n`;
        }
        sqlDump += `\n`;
      }
    }

    sqlDump += `SET FOREIGN_KEY_CHECKS=1;\n`;

    // 3. Return the dump as file download response
    const filename = `scriptiq_backup_${new Date().toISOString().slice(0,10)}.sql`;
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
