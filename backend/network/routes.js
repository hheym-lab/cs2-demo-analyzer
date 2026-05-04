import express from "express"
import { register, login, verifyCode } from "../api/auth.controller.js"
import { upload, uploadDemo } from "../api/demo.controller.js"
import { authMiddleware } from "../middleware/auth.js"
import { getHistory, getStats } from "../api/user.controller.js"
import { pool } from "../db/index.js"

const router = express.Router()

router.post("/auth/register", register)
router.post("/auth/login", login)
router.post("/auth/verify", verifyCode)

router.post("/demo/upload", authMiddleware, upload.single("demo"), uploadDemo)

// USER
router.get("/user/history", authMiddleware, getHistory)
router.get("/user/stats", authMiddleware, getStats)

// PLAYERS
// 🔥 получить игроков
router.get("/user/players/:id", authMiddleware, async (req, res) => {
  const r = await pool.query(
    "SELECT DISTINCT player_name, steamid FROM demo_results WHERE upload_id=$1",
    [req.params.id]
  )
  res.json(r.rows)
})

// 🔥 выбрать игрока
router.post("/user/select-player", authMiddleware, async (req, res) => {
  const { uploadId, player } = req.body

  await pool.query(
    "UPDATE demo_uploads SET selected_player=$1 WHERE id=$2 AND user_id=$3",
    [player, uploadId, req.user.id]
  )

  res.json({ ok: true })
})

// STATUS
router.get("/demo/status/:id", authMiddleware, async (req, res) => {
  const r = await pool.query(
    "SELECT status FROM demo_uploads WHERE id=$1 AND user_id=$2",
    [req.params.id, req.user.id]
  )

  res.json(r.rows[0] || { status: "processing" })
})

export default router