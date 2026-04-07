import { Router } from "express"
import multer from "multer"
import { uploadDemo } from "../api/demo.controller.js"
import { getStatus, getResult } from "../api/demo.controller.js"



const router = Router()

const upload = multer({ dest: "uploads/" })


router.get("/demo/status/:id", getStatus)
router.get("/demo/result/:id", getResult)
router.get("/", (req, res) => {
  res.json({ message: "API is working" })
})

router.post("/demo/upload", upload.single("demo"), uploadDemo)

export default router


