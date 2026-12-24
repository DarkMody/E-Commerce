const asyncWrapper = require("../middlewares/asyncWrapper");
const httpStatusText = require("../utils/httpStatusText");
const appError = require("../utils/appError");
const pool = require("../config/db");
const redis = require("../config/redis");

const getLinkedDevices = asyncWrapper(async (req, res, next) => {
  const userId = req.currentUser.id;
  const devices = await pool.query(
    "SELECT user_agent, ip, expires_at, last_used_at FROM trusted_devices WHERE user_id = $1",
    [userId],
  );
  res.json({
    status: httpStatusText.SUCCESS,
    data: devices.rows,
  });
});

const unlinkDevice = asyncWrapper(async (req, res, next) => {
  const userId = req.currentUser.id;
  const { user_agent } = req.body;
  const result = await pool.query(
    "DELETE FROM trusted_devices WHERE user_id = $1 AND user_agent = $2 RETURNING *",
    [userId, user_agent],
  );
  if (result.rowCount === 0) {
    return next(
      appError.create(
        "Device not found or already unlinked",
        404,
        httpStatusText.FAIL,
      ),
    );
  }
  res.json({
    status: httpStatusText.SUCCESS,
    message: "Device unlinked successfully",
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
