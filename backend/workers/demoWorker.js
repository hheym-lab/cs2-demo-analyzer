import { workerData } from "worker_threads"
import { pool } from "../db/index.js"
import fs from "fs"
import { parseEvents } from "../demoparser2/src/node/index.js"

;(async () => {
  try {

    const buffer = fs.readFileSync(workerData.file)

    const events = await parseEvents(buffer, [
      "player_death",
      "player_hurt",
      "round_start"
    ])

    const stats = {}

    let rounds = 0
    let firstKillDone = false

    function init(id, name) {
      if (!id) return

      if (!stats[id]) {
        stats[id] = {
          name,
          kills: 0,
          deaths: 0,
          assists: 0,
          headshots: 0,
          damage: 0,
          entryKills: 0,
          clutchWins: 0,
          positions: []
        }
      }
    }

    for (const e of events) {

      if (e.event_name === "round_start") {
        rounds++
        firstKillDone = false
      }

      if (e.event_name === "player_death") {

        const attacker = e.attacker_steamid
        const victim = e.user_steamid

        init(attacker, e.attacker_name)
        init(victim, e.user_name)

        if (attacker) {
          stats[attacker].kills++

          if (e.headshot) stats[attacker].headshots++

          // ENTRY
          if (!firstKillDone) {
            stats[attacker].entryKills++
            firstKillDone = true
          }

          // POSITION (для heatmap)
          stats[attacker].positions.push({
            x: e.attacker_x,
            y: e.attacker_y
          })
        }

        if (victim) stats[victim].deaths++
      }

      if (e.event_name === "player_hurt") {
        const attacker = e.attacker_steamid
        if (!attacker) continue

        init(attacker, e.attacker_name)
        stats[attacker].damage += e.dmg_health || 0
      }
    }

    // SAVE
    for (const id in stats) {

      const s = stats[id]

      const kd = s.deaths === 0 ? s.kills : +(s.kills / s.deaths).toFixed(2)
      const hs = s.kills === 0 ? 0 : Math.round((s.headshots / s.kills) * 100)
      const adr = rounds === 0 ? 0 : Math.round(s.damage / rounds)
      const kast = rounds === 0 ? 0 : Math.round(((rounds - s.deaths) / rounds) * 100)

      const avgX = s.positions.length
        ? s.positions.reduce((a, p) => a + p.x, 0) / s.positions.length
        : 0

      const avgY = s.positions.length
        ? s.positions.reduce((a, p) => a + p.y, 0) / s.positions.length
        : 0

      const killPositions = JSON.stringify(s.positions)

      await pool.query(
        `INSERT INTO demo_results(
          upload_id,
          steamid,
          player_name,
          kills,
          deaths,
          assists,
          headshots,
          damage,
          kd,
          hs_percent,
          adr,
          entry_kills,
          kast,
          pos_x,
          pos_y,
          clutch_wins,
          kill_positions
        )
        VALUES($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11,$12,$13,$14,$15,$16,$17)`,
        [
          workerData.uploadId,
          id,
          s.name,
          s.kills,
          s.deaths,
          s.assists,
          s.headshots,
          s.damage,
          kd,
          hs,
          adr,
          s.entryKills,
          kast,
          avgX,
          avgY,
          s.clutchWins,
          killPositions
        ]
      )
    }

    await pool.query(
      "UPDATE demo_uploads SET status='done' WHERE id=$1",
      [workerData.uploadId]
    )

  } catch (err) {
    console.error(err)

    await pool.query(
      "UPDATE demo_uploads SET status='error' WHERE id=$1",
      [workerData.uploadId]
    )
  }
})()