import { pool } from "../db/index.js"
import { processDemo } from "../workers/demoWorker.js"

export async function uploadDemo(req, res) {

  const file = req.file

  if (!file) {
    return res.status(400).json({ error: "No file uploaded" })
  }

  const result = await pool.query(
    "INSERT INTO demo_uploads(filename, status) VALUES($1, $2) RETURNING id",
    [file.filename, "processing"]
  )

  const uploadId = result.rows[0].id

  processDemo(uploadId, file.path)

  res.json({
    message: "Demo uploaded",
    uploadId
  })
}

export async function getStatus(req, res) {

  const id = req.params.id

  const result = await pool.query(
    "SELECT status FROM demo_uploads WHERE id=$1",
    [id]
  )

  res.json(result.rows[0])
}

export async function getResult(req, res) {

  const id = req.params.id

  const result = await pool.query(
    "SELECT * FROM demo_results WHERE upload_id=$1",
    [id]
  )

  res.json(result.rows[0])
}