import pkg from "pg"
const { Pool } = pkg

export const pool = new Pool({
  user: "postgres",
  host: "localhost",
  database: "cs2_analyzer",
  password: "2a0r0t6em",
  port: 5432
})