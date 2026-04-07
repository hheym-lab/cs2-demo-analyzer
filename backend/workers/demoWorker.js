import { pool } from "../db/index.js"
import { parseDemo } from "../analysis-module/demoParser.js"

export async function processDemo(uploadId, filePath) {

  try {

    const stats = await parseDemo(filePath)

    await pool.query(
      "INSERT INTO demo_results(upload_id, kills, deaths, rounds, kd) VALUES($1,$2,$3,$4,$5)",
      [
        uploadId,
        stats.kills,
        stats.deaths,
        stats.rounds,
        stats.kd
      ]
    )

    await pool.query(
      "UPDATE demo_uploads SET status='done' WHERE id=$1",
      [uploadId]
    )

    console.log("Demo processed:", uploadId)

  } catch (err) {

    console.error(err)

    await pool.query(
      "UPDATE demo_uploads SET status='error' WHERE id=$1",
      [uploadId]
    )
  }
}