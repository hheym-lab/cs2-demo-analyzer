import pkg from "pg"

const { Pool } = pkg

export const pool = new Pool({
  user: "postgres",
  password: "2a0r0t6em", 
  host: "localhost",
  port: 5432,
  database: "cs2_analyzer"
})