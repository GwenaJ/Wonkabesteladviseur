import pg from "pg";

const { Pool } = pg;

let retoolPool: pg.Pool | null = null;

export function getRetoolPool(): pg.Pool {
  if (!retoolPool) {
    const connectionString = process.env.RETOOL_DATABASE_URL;
    if (!connectionString) {
      throw new Error("RETOOL_DATABASE_URL is not configured");
    }

    retoolPool = new Pool({
      connectionString,
      ssl: {
        rejectUnauthorized: false,
      },
      max: 5,
      idleTimeoutMillis: 30000,
      connectionTimeoutMillis: 10000,
    });
  }

  return retoolPool;
}

export async function getWonkaPublishers(): Promise<
  { id: number; name: string; concern: string | null }[]
> {
  const pool = getRetoolPool();

  const result = await pool.query(
    `SELECT id, uitgeversnaam, "Concern" FROM "2026-Libris uitgeverslijst" WHERE "In Wonka" = true ORDER BY uitgeversnaam`
  );

  return result.rows.map((row: any) => ({
    id: row.id,
    name: row.uitgeversnaam,
    concern: row["Concern"] || null,
  }));
}

export async function getAllPublishers(): Promise<
  { id: number; name: string; concern: string | null; inWonka: boolean }[]
> {
  const pool = getRetoolPool();

  const result = await pool.query(
    `SELECT id, uitgeversnaam, "Concern", "In Wonka" FROM "2026-Libris uitgeverslijst" ORDER BY uitgeversnaam`
  );

  return result.rows.map((row: any) => ({
    id: row.id,
    name: row.uitgeversnaam,
    concern: row["Concern"] || null,
    inWonka: row["In Wonka"] === true,
  }));
}

export async function testRetoolConnection(): Promise<boolean> {
  try {
    const pool = getRetoolPool();
    await pool.query("SELECT 1");
    return true;
  } catch (error) {
    console.error("Retool DB connection failed:", error);
    return false;
  }
}
