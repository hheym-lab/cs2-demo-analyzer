import pkg from "pg"
const { Pool } = pkg

export const pool = new Pool({
  user: "postgres",
  host: "localhost",
  database: "cs2_analyzer",
  password: "2a0r0t6em",
  port: 5432
})

pool.query(`ALTER TABLE demo_results ADD COLUMN IF NOT EXISTS kill_positions JSONB DEFAULT '[]'::jsonb`).catch(err => {
  // Игнорируем ошибки (если таблица не существует и т.д.)
})