import nodemailer from "nodemailer"

export const transporter = nodemailer.createTransport({
  service: "gmail",
  auth: {
    user: "5vas.artem5@gmail.com",
    pass: "gnglitfauhhijpik"
  }
})

export async function sendCode(email, code) {
  await transporter.sendMail({
    to: email,
    subject: "Your login code",
    text: `Your code: ${code}`
  })
}