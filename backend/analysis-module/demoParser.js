import { parseEvent } from "@laihoe/demoparser2"

export async function parseDemo(filePath) {

  const deaths = parseEvent(filePath, "player_death", [], [
    "attacker_name",
    "user_name",
    "assister_name",
    "headshot"
  ])

  const damages = parseEvent(filePath, "player_hurt", [], [
    "attacker_name",
    "dmg_health"
  ])

  const players = {}

  function initPlayer(name) {
    if (!players[name]) {
      players[name] = {
        kills: 0,
        deaths: 0,
        assists: 0,
        headshots: 0,
        damage: 0
      }
    }
  }

  for (const e of deaths) {

    if (e.attacker_name) {
      initPlayer(e.attacker_name)
      players[e.attacker_name].kills++
      if (e.headshot) players[e.attacker_name].headshots++
    }

    if (e.user_name) {
      initPlayer(e.user_name)
      players[e.user_name].deaths++
    }

    if (e.assister_name) {
      initPlayer(e.assister_name)
      players[e.assister_name].assists++
    }
  }

  for (const e of damages) {
    if (e.attacker_name) {
      initPlayer(e.attacker_name)
      players[e.attacker_name].damage += e.dmg_health || 0
    }
  }

  let result = Object.entries(players).map(([name, s]) => ({
    player: name,
    ...s,
    kd: s.deaths === 0 ? s.kills : +(s.kills / s.deaths).toFixed(2),
    hs_percent: s.kills === 0 ? 0 : Math.round((s.headshots / s.kills) * 100)
  }))

  result.sort((a, b) => (b.kills + b.damage) - (a.kills + a.damage))

  return result.map((p, i) => ({
    ...p,
    mvp: i === 0,
    is_winner: i < 5
  }))
}