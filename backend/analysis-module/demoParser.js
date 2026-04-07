import { parseEvent } from "@laihoe/demoparser2"

export async function parseDemo(filePath) {

  try {

    // получаем все убийства
    const deaths = parseEvent(
      filePath,
      "player_death",
      [], // игроки (можно фильтровать)
      ["total_rounds_played"]
    )

    const kills = deaths.length

    // упрощённо считаем deaths
    const playerDeaths = Math.floor(kills / 2)

    const rounds =
      deaths.length > 0
        ? deaths[deaths.length - 1].total_rounds_played
        : 0

    const kd =
      playerDeaths === 0
        ? kills
        : kills / playerDeaths

    return {
      kills,
      deaths: playerDeaths,
      rounds,
      kd
    }

  } catch (err) {

    console.error("PARSER ERROR:", err)

    throw err
  }
}