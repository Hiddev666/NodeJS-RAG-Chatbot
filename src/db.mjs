import { Pool } from 'pg';
import dotenv from "dotenv";

dotenv.config();


const pool = new Pool({ connectionString: process.env.POSTGRESQL_URL });

const initDB = async () => {
  await pool.query(`CREATE EXTENSION IF NOT EXISTS vector`);

  await pool.query(`
    CREATE TABLE IF NOT EXISTS documents (
      id UUID PRIMARY KEY,
      content TEXT NOT NULL,
      source TEXT NOT NULL,
      embedding VECTOR(3072)
    )
  `);

  console.log("[LOG] Database Ready");
}

export { initDB, pool }
