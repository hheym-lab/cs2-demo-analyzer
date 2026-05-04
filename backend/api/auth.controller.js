import { pool } from "../db/index.js"
import bcrypt from "bcrypt"
import jwt from "jsonwebtoken"
import { sendCode } from "../utils/mailer.js"

const codes = {}

export const register = async (req, res) => {
  const { email, password, player_name } = req.body

  if (!email || !password || !player_name) {
    return res.status(400).json({ error: "fill all fields" })
  }

  const hash = await bcrypt.hash(password, 10)

  await pool.query(
    "INSERT INTO users(email,password_hash,player_name) VALUES($1,$2,$3)",
    [email, hash, player_name]
  )

  res.json({ message: "registered" })
}

export const login = async (req, res) => {
  const { email, password } = req.body

  if (!email || !password) {
    return res.status(400).json({ error: "fill all fields" })
  }

  const user = await pool.query(
    "SELECT * FROM users WHERE email=$1",
    [email]
  )

  if (!user.rows.length) {
    return res.status(400).json({ error: "user not found" })
  }

  const valid = await bcrypt.compare(
    password,
    user.rows[0].password_hash
  )

  if (!valid) {
    return res.status(400).json({ error: "wrong password" })
  }

  const code = Math.floor(100000 + Math.random() * 900000).toString()

  codes[user.rows[0].id] = code

  console.log("CODE:", code) // 👈 важно (если почта не работает)

  await sendCode(email, code)

  res.json({ userId: user.rows[0].id })
}

export const verifyCode = (req, res) => {
  const { userId, code } = req.body

  // ❗ жёсткая проверка
  if (!userId || !code) {
    return res.status(400).json({ error: "missing data" })
  }

  if (!codes[userId]) {
    return res.status(400).json({ error: "no code requested" })
  }

  if (codes[userId] !== code) {
    return res.status(400).json({ error: "wrong code" })
  }

  delete codes[userId]

  const token = jwt.sign({ id: userId }, "secret", {
    expiresIn: "7d"
  })

  res.json({ token })
}