const nodemailer = require("nodemailer");
const asyncWrapper = require("../middlewares/asyncWrapper");
const appError = require("./appError");
const httpStatusText = require("./httpStatusText");

const transporter = nodemailer.createTransport({
  host: "smtp.gmail.com",
  port: 587,
  secure: false,
  auth: {
    user: process.env.SMTP_USER,
    pass: process.env.SMTP_PASS,
  },
});

const sendMessage = async (userEmail, subject, body) => {
  try {
    // await transporter.verify();
    const info = await transporter.sendMail({
      from: `"DarkZon" <${process.env.SMTP_USER}>`,
      to: userEmail,
      subject,
      text: body,
      html: `<p>${body}</p>`,
    });

    console.log("Message sent:", info.messageId);
  } catch (err) {
    console.error("Failed to send email:", err);
  }
};

module.exports = sendMessage;
