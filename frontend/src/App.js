import { useState } from "react"

function App() {

  const [file, setFile] = useState(null)
  const [message, setMessage] = useState("")
  const [uploadId, setUploadId] = useState(null)
  const [status, setStatus] = useState("")
  const [result, setResult] = useState(null)

  const handleUpload = async () => {

    const formData = new FormData()
    formData.append("demo", file)

    const res = await fetch("http://localhost:3000/api/demo/upload", {
      method: "POST",
      body: formData
    })

    const data = await res.json()

    setMessage(data.message)
    setUploadId(data.uploadId)
  }

  const checkStatus = async () => {
    const res = await fetch(`http://localhost:3000/api/demo/status/${uploadId}`)
    const data = await res.json()
    setStatus(data.status)
  }

  const getResult = async () => {
    const res = await fetch(`http://localhost:3000/api/demo/result/${uploadId}`)
    const data = await res.json()
    setResult(data)
  }

  return (
    <div style={{ padding: 40 }}>

      <h1>CS2 Demo Analyzer</h1>

      <input
        type="file"
        onChange={(e) => setFile(e.target.files[0])}
      />

      <button onClick={handleUpload}>
        Upload
      </button>

      <p>{message}</p>

      {uploadId && (
        <>
          <p>Upload ID: {uploadId}</p>

          <button onClick={checkStatus}>
            Check Status
          </button>

          <p>Status: {status}</p>

          <button onClick={getResult}>
            Get Result
          </button>

          {result && (
            <div>
              <p>Kills: {result.kills}</p>
              <p>Deaths: {result.deaths}</p>
              <p>Rounds: {result.rounds}</p>
              <p>KD: {result.kd}</p>
            </div>
          )}
        </>
      )}

    </div>
  )
}

export default App