import multer from "multer"
import { pool } from "../db/index.js"
import { Worker } from "worker_threads"
import path from "path"
import { fileURLToPath } from "url"

const upload = multer({ dest: "uploads/" })
export { upload }

const __filename = fileURLToPath(import.meta.url)
const __dirname = path.dirname(__filename)

export const uploadDemo = async (req, res) => {

  const file = req.file

  if (!file) {
    return res.status(400).json({ error: "no file uploaded" })
  }

  const r = await pool.query(
    "INSERT INTO demo_uploads(user_id,filename,status) VALUES($1,$2,$3) RETURNING id",
    [req.user.id, file.filename, "processing"]
  )

  const uploadId = r.rows[0].id

  const workerPath = path.join(__dirname, "../workers/demoWorker.js")

  const worker = new Worker(workerPath, {
    workerData: { file: file.path, uploadId }
  })

  worker.on("message", (msg) => {
    console.log("WORKER:", msg)
  })

  worker.on("error", async (err) => {
    console.error("WORKER ERROR:", err)

    await pool.query(
      "UPDATE demo_uploads SET status='error' WHERE id=$1",
      [uploadId]
    )
  })

  worker.on("exit", (code) => {
    if (code !== 0) {
      console.error("Worker stopped with code", code)
    }
  })

  res.json({ uploadId })
}