import { useState, useEffect, useRef } from "react"

const HeatmapCanvas = ({ matches }) => {
  const canvasRef = useRef(null)

  useEffect(() => {
    const canvas = canvasRef.current
    if (!canvas) return
    const ctx = canvas.getContext("2d")
    
    ctx.clearRect(0, 0, canvas.width, canvas.height)
    ctx.fillStyle = "#1e293b"
    ctx.fillRect(0, 0, canvas.width, canvas.height)
    
    matches.forEach(m => {
      const x = m.pos_x || 0
      const y = m.pos_y || 0
      
      const mappedX = ((x + 3000) / 6000) * canvas.width
      const mappedY = canvas.height - ((y + 3000) / 6000) * canvas.height
      
      ctx.beginPath()
      ctx.arc(mappedX, mappedY, 8, 0, Math.PI * 2)
      ctx.fillStyle = "rgba(239, 68, 68, 0.8)"
      ctx.shadowColor = "red"
      ctx.shadowBlur = 10
      ctx.fill()
    })
  }, [matches])

  return <canvas ref={canvasRef} width={400} height={400} style={{ borderRadius: 8, maxWidth: "100%", marginTop: 10 }} />
}

function App() {

  const [page, setPage] = useState("login")

  const [email, setEmail] = useState("")
  const [password, setPassword] = useState("")
  const [code, setCode] = useState("")

  const [userId, setUserId] = useState(null)
  const [token, setToken] = useState("")

  const [file, setFile] = useState(null)

  const [history, setHistory] = useState([])
  const [players, setPlayers] = useState([])
  const [selectedUpload, setSelectedUpload] = useState(null)

  const [stats, setStats] = useState({
    total: {},
    matches: [],
    progress: []
  })

  // ================= AUTH =================

  const register = async () => {
    if (!email || !password) return alert("fill all fields")

    await fetch("http://localhost:3000/api/auth/register", {
      method: "POST",
      headers: {"Content-Type": "application/json"},
      body: JSON.stringify({ email, password })
    })

    alert("registered")
  }

  const login = async () => {
    if (!email || !password) return alert("fill fields")

    const res = await fetch("http://localhost:3000/api/auth/login", {
      method: "POST",
      headers: {"Content-Type": "application/json"},
      body: JSON.stringify({ email, password })
    })

    const data = await res.json()
    if (!res.ok) return alert(data.error)

    setUserId(data.userId)
    alert("code sent")
  }

  const verify = async () => {
    if (!userId || !code) return alert("enter code")

    const res = await fetch("http://localhost:3000/api/auth/verify", {
      method: "POST",
      headers: {"Content-Type": "application/json"},
      body: JSON.stringify({ userId, code })
    })

    const data = await res.json()
    if (!res.ok) return alert(data.error)

    setToken(data.token)
    setPage("dashboard")
  }

  // ================= DATA =================

  const loadData = async () => {

    const h = await fetch("http://localhost:3000/api/user/history", {
      headers: { Authorization: token }
    }).then(r => r.json())

    const s = await fetch("http://localhost:3000/api/user/stats", {
      headers: { Authorization: token }
    }).then(r => r.json())

    setHistory(h || [])

    setStats({
      total: s.total || {},
      matches: s.matches || [],
      progress: s.progress || []
    })
  }

  useEffect(() => {
    if (token) loadData()
  }, [token])

  useEffect(() => {
    if (!token) return
    const i = setInterval(loadData, 5000)
    return () => clearInterval(i)
  }, [token])

  // ================= DEMO =================

  const waitForResult = (id) => {
    const interval = setInterval(async () => {
      const res = await fetch(`http://localhost:3000/api/demo/status/${id}`)
      const data = await res.json()

      if (data.status === "done") {
        clearInterval(interval)
        alert("analysis complete")
        loadData()
      }

      if (data.status === "error") {
        clearInterval(interval)
        alert("error")
      }

    }, 2000)
  }

  const upload = async () => {
    if (!file) return alert("choose file")

    const formData = new FormData()
    formData.append("demo", file)

    const res = await fetch("http://localhost:3000/api/demo/upload", {
      method: "POST",
      headers: { Authorization: token },
      body: formData
    })

    const data = await res.json()

    alert("uploaded")
    waitForResult(data.uploadId)
  }

  // ================= PLAYERS =================

  const loadPlayers = async (uploadId) => {

    const res = await fetch(`http://localhost:3000/api/user/players/${uploadId}`, {
      headers: { Authorization: token }
    })

    const data = await res.json()

    setPlayers(data || [])
    setSelectedUpload(uploadId)
  }

  const choosePlayer = async (steamid) => {

    if (!selectedUpload) return alert("select match")

    await fetch("http://localhost:3000/api/user/select-player", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: token
      },
      body: JSON.stringify({
        uploadId: selectedUpload,
        player: steamid
      })
    })

    setPlayers([])
    setSelectedUpload(null)

    loadData()
  }

  // ================= STYLES =================

  const card = {
    background: "#1e293b",
    padding: 16,
    borderRadius: 12,
    marginBottom: 12
  }

  const btn = {
    margin: 5,
    padding: "8px 14px",
    background: "#3b82f6",
    border: "none",
    color: "white",
    borderRadius: 8,
    cursor: "pointer"
  }

  const input = {
    padding: 10,
    margin: 5,
    borderRadius: 6,
    border: "1px solid #333",
    width: 220
  }

  // ================= LOGIN =================

  if (page === "login") {
    return (
      <div style={{
        display: "flex",
        justifyContent: "center",
        alignItems: "center",
        height: "100vh",
        background: "#0f172a",
        color: "white"
      }}>
        <div style={{ textAlign: "center" }}>
          <h2>CS2 Analyzer</h2>

          <input style={input} placeholder="email" onChange={e => setEmail(e.target.value)} />
          <br />
          <input style={input} placeholder="password" type="password" onChange={e => setPassword(e.target.value)} />

          <br />

          <button style={btn} onClick={register}>Register</button>
          <button style={btn} onClick={login}>Login</button>

          <br />

          <input style={input} placeholder="code" onChange={e => setCode(e.target.value)} />
          <br />
          <button style={btn} onClick={verify}>Verify</button>
        </div>
      </div>
    )
  }

  // ================= DASHBOARD =================

  return (
    <div style={{
      background: "#0f172a",
      minHeight: "100vh",
      color: "white",
      padding: 20,
      fontFamily: "Arial"
    }}>

      <h1>CS2 Analyzer</h1>

      {/* UPLOAD */}
      <div style={card}>
        <h3>Upload demo</h3>
        <input type="file" onChange={e => setFile(e.target.files[0])} />
        <button style={btn} onClick={upload}>Upload</button>
      </div>

      {/* TOTAL */}
      <div style={card}>
        <h3>Total stats</h3>

        <div>Kills: {stats.total.kills ?? 0}</div>
        <div>Deaths: {stats.total.deaths ?? 0}</div>
        <div>KD: {stats.total.kd ?? 0}</div>

        <hr />

        <div>ADR: {stats.total.adr ?? 0}</div>
        <div>HS%: {stats.total.hs_percent ?? 0}</div>
        <div>Entry: {stats.total.entry_kills ?? 0}</div>
        <div>KAST: {stats.total.kast ?? 0}%</div>
      </div>

      {/* PROGRESS */}
      <div style={card}>
        <h3>Progress</h3>

        {stats.progress.length === 0 && <div>No data</div>}

          {stats.progress.length > 0 && (() => {
            const maxKills = Math.max(...stats.progress.map(p => p.kills), 1);
            return stats.progress.map((p, i) => (
              <div key={i} style={{
                marginBottom: 6,
                background: "#0f172a",
                padding: 6,
                borderRadius: 6,
                position: "relative",
                overflow: "hidden"
              }}>
                <div style={{
                  position: "absolute",
                  left: 0, top: 0, bottom: 0,
                  width: `${(p.kills / maxKills) * 100}%`,
                  background: "rgba(59, 130, 246, 0.3)",
                  zIndex: 0
                }} />
                <span style={{ position: "relative", zIndex: 1 }}>{p.created_at} — {p.kills} kills</span>
              </div>
            ));
          })()}
      </div>

      {/* HEATMAP */}
      <div style={card}>
        <h3>Heatmap</h3>
        <HeatmapCanvas matches={stats.matches} />
      </div>

      {/* MATCHES */}
      <div style={card}>
        <h3>Matches</h3>

        {history.map(h => (
          <div key={h.id}>
            Match #{h.id} - {h.status}

            {h.status === "done" && (
              <button style={btn} onClick={() => loadPlayers(h.id)}>
                Choose player
              </button>
            )}
          </div>
        ))}
      </div>

      {/* PLAYERS */}
      {players.length > 0 && (
        <div style={card}>
          <h3>Select player</h3>

          {players.map(p => (
            <div key={p.steamid}>
              {p.player_name}
              <button style={btn} onClick={() => choosePlayer(p.steamid)}>
                Select
              </button>
            </div>
          ))}
        </div>
      )}

      {/* MATCH STATS */}
      <div style={card}>
        <h3>Match stats</h3>

        {stats.matches.map((m, i) => (
          <div key={i} style={{
            background: "#0f172a",
            padding: 12,
            borderRadius: 10,
            marginBottom: 10
          }}>
            <b>{m.player_name}</b>

            <div>K/D/A: {m.kills}/{m.deaths}/{m.assists}</div>

            <div>
              KD: {m.kd} | ADR: {m.adr} | HS: {m.hs_percent}%
            </div>

            <div>
              Entry: {m.entry_kills} | KAST: {m.kast}%
            </div>
          </div>
        ))}
      </div>

    </div>
  )
}

export default App