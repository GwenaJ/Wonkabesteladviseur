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
  { id: number; name: string; variations: string[] }[]
> {
  const pool = getRetoolPool();

  try {
    const result = await pool.query(
      `SELECT * FROM wonka_publishers ORDER BY name`
    );
    return result.rows.map((row: any) => ({
      id: row.id,
      name: row.name || row.publisher_name || row.uitgever || "",
      variations: row.variations || row.aliases || [],
    }));
  } catch (error: any) {
    console.error("Error fetching Wonka publishers from Retool DB:", error.message);
    throw error;
  }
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
