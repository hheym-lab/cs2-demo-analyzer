import { pool } from "../db/index.js"

export const getHistory = async (req, res) => {

  const r = await pool.query(
    "SELECT * FROM demo_uploads WHERE user_id=$1 ORDER BY id DESC",
    [req.user.id]
  )

  res.json(r.rows)
}

export const getStats = async (req, res) => {

  const userId = req.user.id

  const total = await pool.query(`
    SELECT 
      COALESCE(SUM(dr.kills),0) as kills,
      COALESCE(SUM(dr.deaths),0) as deaths,

      ROUND(
        COALESCE(SUM(dr.kills)::numeric / NULLIF(SUM(dr.deaths),0),0),
        2
      ) as kd,

      ROUND(COALESCE(AVG(dr.adr),0),0) as adr,
      ROUND(COALESCE(AVG(dr.hs_percent),0),0) as hs_percent,
      COALESCE(SUM(dr.entry_kills),0) as entry_kills,
      ROUND(COALESCE(AVG(dr.kast),0),0) as kast

    FROM demo_results dr
    JOIN demo_uploads du ON dr.upload_id = du.id
    WHERE du.user_id = $1
    AND (
      du.selected_player IS NULL 
      OR dr.steamid = du.selected_player
    )
  `, [userId])

  const matches = await pool.query(`
    SELECT 
      dr.*,
      du.created_at,
      du.id as upload_id,
      du.selected_player
    FROM demo_results dr
    JOIN demo_uploads du ON dr.upload_id = du.id
    WHERE du.user_id = $1
    AND (
      du.selected_player IS NULL 
      OR dr.steamid = du.selected_player
    )
    ORDER BY du.created_at DESC
  `, [userId])

  res.json({
    total: total.rows[0] || {},
    matches: matches.rows || [],

    // ✅ нормальный прогресс
    progress: matches.rows.map(m => ({
      date: new Date(m.created_at).toLocaleDateString(),
      kills: m.kills
    }))
  })
}