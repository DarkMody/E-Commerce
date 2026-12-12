const crypto = require("crypto");
const redis = require("../config/redis");
const sendMessage = require("./smtp");
const templetes = require("./templetes");

const CODE_TTL_SECONDS = 5 * 60;
const COOLDOWN_SECONDS = 60;
const MAX_ATTEMPTS = 5;

const hashCode = (email, code) =>
  crypto
    .createHmac("sha256", process.env.JWT_SECRET)
    .update(`${email}:${code}`)
    .digest("hex");

const generateOTP = async (email, purpose) => {
  const key = `otp:${email}`;
  const code = String(crypto.randomInt(0, 1000000)).padStart(6, "0");
  const subject = "OTP Code";
  const body =
    purpose == "login" ? templetes.otpLogin(code) : templetes.otpRegister(code);
  sendMessage(email, subject, body);
  await redis
    .multi()
    .HSET(key, { hash: hashCode(email, code), attempts: 0 })
    .expire(key, CODE_TTL_SECONDS)
    .set(`${key}:cd`, COOLDOWN_SECONDS, { EX: COOLDOWN_SECONDS })
    .exec();
};

module.exports = {
  generateOTP,
  hashCode,
  COOLDOWN_SECONDS,
  MAX_ATTEMPTS,
};
