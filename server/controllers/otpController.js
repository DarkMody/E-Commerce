const asyncWrapper = require("../middlewares/asyncWrapper");
const httpStatusText = require("../utils/httpStatusText");
const appError = require("../utils/appError");
const pool = require("../config/db");
const redis = require("../config/redis");
const otpUtils = require("../utils/otp");
const generateToken = require("../utils/generateToken");

const afterOtpStrategies = {
  login: async (email, res, { trustThisDevice, req }) => {
    const user = await pool.query("SELECT * FROM users WHERE email = $1", [
      email,
    ]);
    row = user.rows[0];
    if (!row) {
      return next(appError.create("Email not found", 404, httpStatusText.FAIL));
    }
    await generateToken(row, res, { trustThisDevice, req });

    return {
      data: {
        id: row.u_id,
        name: row.name,
        email: row.email,
        role: row.role,
        created_at: row.created_at,
        image: row.image,
      },
    };
  },
  register: async (email, res, { trustThisDevice, req }) => {
    const pendingKey = `pending:register:${email}`;
    const pendingRaw = await redis.get(pendingKey);
    if (!pendingRaw) {
      return next(
        appError.create(
          "Registration session expired. Please register again.",
          400,
          httpStatusText.FAIL,
        ),
      );
    }
    const {
      name,
      email: pendingEmail,
      password,
      role,
      store_name,
      store_location,
    } = JSON.parse(pendingRaw);
    let row;
    try {
      if (role === "seller") {
        const client = await pool.connect();
        try {
          await client.query("BEGIN");
          const result = await client.query(
            "INSERT INTO users (name, email, password, role) VALUES ($1, $2, $3, $4) RETURNING *",
            [name, pendingEmail, password, "seller"],
          );
          row = result.rows[0];
          await client.query(
            "INSERT INTO sellers (user_id, store_name, store_location) VALUES ($1, $2, $3)",
            [row.u_id, store_name, store_location],
          );
          await client.query("COMMIT");
        } catch (txErr) {
          await client.query("ROLLBACK");
          throw txErr;
        } finally {
          client.release();
        }
      } else {
        const result = await pool.query(
          "INSERT INTO users (name, email, password) VALUES ($1, $2, $3) RETURNING *",
          [name, pendingEmail, password],
        );
        row = result.rows[0];
      }
    } catch (err) {
      if (err.code === "23505") {
        await redis.del(pendingKey);
        return next(
          appError.create("Email Already Exists", 409, httpStatusText.FAIL),
        );
      }
      throw err;
    }
    await redis.del(pendingKey);
    await generateToken(row, res, { trustThisDevice, req });

    return {
      data: {
        id: row.u_id,
        name: row.name,
        email: row.email,
        role: row.role,
        created_at: row.created_at,
        image: row.image,
      },
    };
  },
  unlinkDevice: async (email, res, { trustThisDevice, req }) => {
    const { d_id } = req.body;
    const result = await pool.query(
      "DELETE FROM trusted_devices WHERE id = $1 RETURNING token_hash",
      [d_id],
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
    return {
      message: "Device unlinked successfully",
    };
  },
  unlinkAllDevices: async (email, res, { trustThisDevice, req }) => {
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
    return {
      message: "All devices unlinked successfully",
    };
  },
};

const verify = asyncWrapper(async (req, res, next) => {
  const { otp, email, trustThisDevice, purpose } = req.body;

  // Using Strategy Pattern to handle different purposes after OTP verification
  const strategy = afterOtpStrategies[purpose];
  if (!strategy) {
    const error = appError.create("Invalid purpose", 400, httpStatusText.FAIL);
    return next(error);
  }

  const key = `otp:${email}`;
  const data = await redis.HGETALL(key);
  if (!data || !data.hash) {
    const error = appError.create("OTP Expired", 400, httpStatusText.FAIL);
    return next(error);
  }
  const attempts = parseInt(data.attempts, 10);
  if (attempts >= otpUtils.MAX_ATTEMPTS) {
    const error = appError.create(
      "Too many attempts. Please try again later.",
      429,
      httpStatusText.FAIL,
    );
    return next(error);
  }
  const hash = otpUtils.hashCode(email, otp);
  if (hash !== data.hash) {
    await redis.HINCRBY(key, "attempts", 1);
    const error = appError.create("Invalid OTP", 400, httpStatusText.FAIL);
    return next(error);
  }

  await redis.del(key);
  const returnData = await strategy(email, res, { trustThisDevice, req });
  return res.json({ status: httpStatusText.SUCCESS, ...returnData });
});

const resend = asyncWrapper(async (req, res, next) => {
  const { email, purpose } = req.body;
  const key = `otp:${email}:cd`;
  const data = await redis.get(key);
  if (data) {
    const ttl = await redis.ttl(key);
    if (ttl > 0) {
      const error = appError.create(
        `Please wait ${ttl} seconds before requesting a new code.`,
        429,
        httpStatusText.FAIL,
      );
      return next(error);
    }
  }
  await otpUtils.generateOTP(email, purpose, req);
  res.json({ status: httpStatusText.SUCCESS, message: "OTP sent" });
});

module.exports = {
  verify,
  resend,
};
