import express from "express"
import cors from "cors"
import routes from "./routes.js"

const app = express()

app.use(express.json())

app.use(cors())
app.get("/", (req, res) =>{
    res.send("Server is working")
})

app.use("/api", routes)

app.listen(3000, () => {
  console.log("Server running on port 3000")
})