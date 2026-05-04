import jwt from "jsonwebtoken"

export const authMiddleware = (req, res, next) => {
  const token = req.headers.authorization

  if (!token) return res.status(401).json({ error: "no token" })

  try {
    const decoded = jwt.verify(token, "secret")
    req.user = decoded
    next()
  } catch {
    res.status(401).json({ error: "invalid token" })
  }
}