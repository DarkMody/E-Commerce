const asyncWrapper = require("../middlewares/asyncWrapper");
const httpStatusText = require("../utils/httpStatusText");
const appError = require("../utils/appError");
const pool = require("../config/db");
const jwt = require("jsonwebtoken");
const sha256 = require("../utils/sha256");
const otpUtils = require("../utils/otp");

const getLinkedDevices = asyncWrapper(async (req, res, next) => {
  const userId = req.currentUser.id;
  let trustedToken = req.cookies?.trustedToken;
  trustedToken = jwt.verify(trustedToken, process.env.JWT_SECRET);
  const currentHash = trustedToken ? sha256(trustedToken.token) : null;

  const devices = await pool.query(
    `SELECT id, user_agent, ip, expires_at, last_used_at, COALESCE(token_hash = $2, false) AS is_current
      FROM trusted_devices
      WHERE user_id = $1 AND expires_at > NOW()
      ORDER BY is_current DESC, last_used_at DESC`,
    [userId, currentHash],
  );
  res.json({
    status: httpStatusText.SUCCESS,
    data: devices.rows,
  });
});

const unlinkDevice = asyncWrapper(async (req, res, next) => {
  const email = req.currentUser.email;
  await otpUtils.generateOTP(email, "unlinkDevice");
  return res.status(200).json({
    status: httpStatusText.SUCCESS,
    message: "OTP Required",
  });
});

const unlinkAllDevices = asyncWrapper(async (req, res, next) => {
  const userId = req.currentUser.id;
  const result = await pool.query(
    "DELETE FROM trusted_devices WHERE user_id = $1 RETURNING *",
    [userId],
  );
  if (result.rowCount === 0) {
    return next(
      appError.create("No linked devices found", 404, httpStatusText.FAIL),
    );
  }
  res.json({
    status: httpStatusText.SUCCESS,
    message: "All devices unlinked successfully",
  });
});

module.exports = {
  getLinkedDevices,
  unlinkDevice,
  unlinkAllDevices,
};
