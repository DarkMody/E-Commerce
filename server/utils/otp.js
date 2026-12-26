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

const formatDevice = (ua = "") => {
  if (!ua) return "Unknown device";
  const browser = /Edg\//.test(ua)
    ? "Edge"
    : /OPR\/|Opera/.test(ua)
      ? "Opera"
      : /Chrome\//.test(ua)
        ? "Chrome"
        : /Firefox\//.test(ua)
          ? "Firefox"
          : /Safari\//.test(ua)
            ? "Safari"
            : "Browser";
  const os = /Windows/.test(ua)
    ? "Windows"
    : /iPhone|iPad/.test(ua)
      ? "iOS"
      : /Mac OS X|Macintosh/.test(ua)
        ? "macOS"
        : /Android/.test(ua)
          ? "Android"
          : /Linux/.test(ua)
            ? "Linux"
            : "Unknown OS";
  return `${browser} on ${os}`;
};

const formatIp = (req) => {
  const raw =
    req?.headers?.["x-forwarded-for"]?.split(",")[0]?.trim() ||
    req?.ip ||
    "Unknown";
  return raw.replace(/^::ffff:/, "");
};

const formatTime = () =>
  new Intl.DateTimeFormat("en-US", {
    month: "short",
    day: "numeric",
    year: "numeric",
    hour: "numeric",
    minute: "2-digit",
    hour12: true,
    timeZone: "UTC",
    timeZoneName: "short",
  }).format(new Date());

const otpBodyStrategy = {
  login: (code, { device, ip, time }) =>
    templetes.otpLogin(code, { device, ip, time }),
  register: (code) => templetes.otpRegister(code),
  unlinkDevice: (code, { device, ip, time }) =>
    templetes.otpUnlinkDevice(code, { device, ip, time }),
  unlinkAllDevices: (code, { device, ip, time }) =>
    templetes.otpUnlinkAllDevices(code, { device, ip, time }),
  changePassword: (code, { device, ip, time }) =>
    templetes.otpChangePassword(code, { device, ip, time }),
  forgotPassword: (code, { device, ip, time }) =>
    templetes.otpForgotPassword(code, { device, ip, time }),
};

const generateOTP = async (email, purpose, req = null) => {
  const key = `otp:${email}`;
  const code = String(crypto.randomInt(0, 1000000)).padStart(6, "0");
  const subject = "OTP Code";
  const body = otpBodyStrategy[purpose]?.(code, {
    device: formatDevice(req?.headers?.["user-agent"]),
    ip: formatIp(req),
    time: formatTime(),
  }); // || templetes.otpRegister(code);
  await sendMessage(email, subject, body);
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
