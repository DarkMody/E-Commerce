const pool = require("../config/db");
const bcrypt = require("bcryptjs");
const asyncWrapper = require("../middlewares/asyncWrapper");
const httpStatusText = require("../utils/httpStatusText");
const appError = require("../utils/appError");
const generateToken = require("../utils/generateToken");
const otpUtils = require("../utils/otp");
const redis = require("../config/redis");
const sha256 = require("../utils/sha256");
const jwt = require("jsonwebtoken");
const multer = require("multer");
const {
  memoryStorage,
  uploadToCloudinary,
  deleteFromCloudinary,
} = require("../utils/image");
const upload = multer({ storage: memoryStorage });

const isProduction =
  process.env.NODE_ENV === "production" || Boolean(process.env.VERCEL);

const cookieOptions = {
  httpOnly: true,
  secure: isProduction,
  sameSite: isProduction ? "none" : "lax",
  path: "/",
};

const getUser = asyncWrapper(async (req, res, next) => {
  res.json({ status: httpStatusText.SUCCESS, data: req.currentUser });
});

const registerUser = asyncWrapper(async (req, res, next) => {
  const { name, email, password } = req.body;
  const validate = await pool.query("select * from users where email = $1", [
    email,
  ]);
  if (validate.rows.length === 0) {
    const hashed = await bcrypt.hash(password, 10);
    await redis.set(
      `pending:register:${email}`,
      JSON.stringify({ name, email, password: hashed }),
      { EX: 15 * 60 },
    );
    await otpUtils.generateOTP(email, "register", req);
    return res.status(200).json({
      status: httpStatusText.SUCCESS,
      message: "OTP Required",
    });
  }
  const error = appError.create(
    "Email Already Exists",
    409,
    httpStatusText.FAIL,
  );
  return next(error);
});

const login = asyncWrapper(async (req, res, next) => {
  const { email, password } = req.body;
  const validate = await pool.query("select * from users where email = $1", [
    email,
  ]);
  if (validate.rows.length === 1) {
    const check = await bcrypt.compare(password, validate.rows[0].password);
    if (check) {
      const row = validate.rows[0];
      let trustedToken;
      if (req.cookies?.trustedToken) {
        trustedToken = jwt.verify(
          req.cookies?.trustedToken,
          process.env.JWT_SECRET,
        );
      }
      trustedToken = trustedToken?.token;
      if (trustedToken) {
        const trustedDevices = await pool.query(
          "SELECT * FROM trusted_devices WHERE token_hash = $1 AND user_id = $2 AND expires_at > NOW()",
          [sha256(trustedToken), row.u_id],
        );
        if (trustedDevices.rows.length !== 0) {
          await pool.query(
            "UPDATE trusted_devices SET last_used_at = NOW() WHERE token_hash = $1 AND user_id = $2",
            [sha256(trustedToken), row.u_id],
          );
          await generateToken(row, res);
          return res.status(200).json({
            status: httpStatusText.SUCCESS,
            data: {
              id: row.u_id,
              name: row.name,
              email: row.email,
              role: row.role,
              created_at: row.created_at,
              image: row.image,
            },
          });
        }
      }
      await otpUtils.generateOTP(email, "login", req);
      return res.status(200).json({
        status: httpStatusText.SUCCESS,
        message: "OTP Required",
      });
    } else {
      const error = appError.create(
        "Email or Password is wrong",
        401,
        httpStatusText.FAIL,
      );
      return next(error);
    }
  }
  const error = appError.create("Email not found", 404, httpStatusText.FAIL);
  return next(error);
});

const logout = asyncWrapper(async (req, res, next) => {
  res.clearCookie("accessToken", cookieOptions);
  res.clearCookie("refreshToken", cookieOptions);
  // res.clearCookie("trustedToken", cookieOptions);
  res.json({ status: httpStatusText.SUCCESS, message: "Logged out" });
});

const deleteUser = asyncWrapper(async (req, res, next) => {
  const user = await pool.query(`SELECT * FROM users WHERE u_id = $1`, [
    req.params.u_id,
  ]);
  if (req.currentUser.id === req.params.u_id) {
    if (
      user.rows[0]?.image &&
      user.rows[0].image !==
        "https://res.cloudinary.com/i8dsiy94/image/upload/v1795207112/default.jpg"
    ) {
      await deleteFromCloudinary(user.rows[0].image);
    }
    await pool.query(`DELETE FROM users WHERE u_id = $1`, [req.params.u_id]);
    res.clearCookie("accessToken", cookieOptions);
    res.clearCookie("refreshToken", cookieOptions);
    res.clearCookie("trustedToken", cookieOptions);
    return res.json({
      status: httpStatusText.SUCCESS,
      message: "Account has been deleted",
    });
  }
  const error = appError.create(
    "You don't have permission to delete this account",
    403,
    httpStatusText.FAIL,
  );
  return next(error);
});

const editUser = asyncWrapper(async (req, res, next) => {
  if (req.currentUser.id === req.params.u_id) {
    const allowedFields = ["name", "email"];
    const fieldsToUpdate = Object.keys(req.body).filter((key) =>
      allowedFields.includes(key),
    );

    if (fieldsToUpdate.includes("email")) {
      const validate = await pool.query(
        "select * from users where email = $1",
        [req.body.email],
      );
      if (
        validate.rows.length !== 0 &&
        validate.rows[0].email != req.body.email
      ) {
        const error = appError.create(
          "Email Already Exists",
          409,
          httpStatusText.FAIL,
        );
        return next(error);
      }
    }
    if (fieldsToUpdate.length !== 0 || req.file) {
      let values = fieldsToUpdate.map((field) => req.body[field]);
      if (req.file) {
        const imageUrl = await uploadToCloudinary(req.file.buffer);
        fieldsToUpdate.push("image");
        values.push(imageUrl);
      }
      const setClause = fieldsToUpdate
        .map((field, i) => `${field} = $${i + 1}`)
        .join(", ");

      const query = `
            UPDATE users
            SET ${setClause}
            WHERE u_id = '${req.params.u_id}'
            RETURNING *;
        `;

      try {
        const result = await pool.query(query, values);
        if (
          req.currentUser.image !=
            "https://res.cloudinary.com/i8dsiy94/image/upload/v1795207112/default.jpg" &&
          req.file
        ) {
          await deleteFromCloudinary(req.currentUser.image);
        }
        const row = result.rows[0];
        await generateToken(row, res);
        return res.json({
          status: httpStatusText.SUCCESS,
          data: {
            id: row.u_id,
            name: row.name,
            email: row.email,
            role: row.role,
            created_at: row.created_at,
            image: row.image,
          },
        });
      } catch (error) {
        if (req.file) {
          await deleteFromCloudinary(values[values.length - 1]);
        }
        return next(
          appError.create("Could not edit profile", 500, httpStatusText.ERROR),
        );
      }
    } else {
      const error = appError.create(
        "No valid fields here",
        400,
        httpStatusText.FAIL,
      );
      return next(error);
    }
  }
  const error = appError.create(
    "You don't have permission to edit this account",
    403,
    httpStatusText.FAIL,
  );
  return next(error);
});

const changePassword = asyncWrapper(async (req, res, next) => {
  const { currentPassword, newPassword } = req.body;
  const user = await pool.query("select * from users where u_id = $1", [
    req.currentUser.id,
  ]);
  if (user.rows.length === 1) {
    const check = await bcrypt.compare(currentPassword, user.rows[0].password);
    if (check) {
      if (currentPassword == newPassword) {
        const error = appError.create(
          "Current Password can't be the same as New Password",
          401,
          httpStatusText.FAIL,
        );
        return next(error);
      }
      const hashed = await bcrypt.hash(newPassword, 10);
      await redis.set(
        `pending:password:${user.rows[0].email}`,
        JSON.stringify({ userId: req.currentUser.id, password: hashed }),
        { EX: 15 * 60 },
      );
      await otpUtils.generateOTP(user.rows[0].email, "changePassword", req);
      return res.status(200).json({
        status: httpStatusText.SUCCESS,
        message: "OTP Required",
      });
    } else {
      const error = appError.create(
        "Current Password is wrong",
        401,
        httpStatusText.FAIL,
      );
      return next(error);
    }
  }
  const error = appError.create("User not found", 404, httpStatusText.FAIL);
  return next(error);
});

const forgotPassword = asyncWrapper(async (req, res, next) => {
  const { email } = req.body;
  const user = await pool.query("SELECT 1 FROM users WHERE email = $1", [
    email,
  ]);
  if (user.rows.length === 0) {
    return next(appError.create("Email not found", 404, httpStatusText.FAIL));
  }
  await otpUtils.generateOTP(email, "forgotPassword", req);
  return res.status(200).json({
    status: httpStatusText.SUCCESS,
    message: "OTP Required",
  });
});

const resetPassword = asyncWrapper(async (req, res, next) => {
  const { email, resetToken, newPassword } = req.body;
  if (!resetToken || !newPassword || String(newPassword).length < 5) {
    return next(
      appError.create(
        "Valid reset token and password (min 5 characters) are required",
        400,
        httpStatusText.FAIL,
      ),
    );
  }
  const resetKey = `reset:password:${email}`;
  const storedHash = await redis.get(resetKey);
  if (!storedHash || storedHash !== sha256(resetToken)) {
    return next(
      appError.create(
        "Reset session expired or invalid. Please try again.",
        400,
        httpStatusText.FAIL,
      ),
    );
  }
  const hashed = await bcrypt.hash(newPassword, 10);
  const result = await pool.query(
    "UPDATE users SET password = $1 WHERE email = $2",
    [hashed, email],
  );
  if (result.rowCount === 0) {
    return next(appError.create("Email not found", 404, httpStatusText.FAIL));
  }
  await redis.del(resetKey);

  // Unlink all devices after password reset
  const user = await pool.query("SELECT u_id FROM users WHERE email = $1", [
    email,
  ]);
  if (user.rows.length === 0) {
    return next(appError.create("User not found", 404, httpStatusText.FAIL));
  }
  const userId = user.rows[0].u_id;
  const deletedDevices = await pool.query(
    "DELETE FROM trusted_devices WHERE user_id = $1 RETURNING *",
    [userId],
  );
  if (deletedDevices.rowCount === 0) {
    return next(
      appError.create("No linked devices found", 404, httpStatusText.FAIL),
    );
  }
  const blockAllTokens = deletedDevices.rows.map((device) =>
    pool.query("INSERT INTO blocked_tokens (token_hash) VALUES ($1)", [
      device.token_hash,
    ]),
  );
  await Promise.all(blockAllTokens);

  return res.status(200).json({
    status: httpStatusText.SUCCESS,
    message: "Password reset successfully and all devices unlinked",
  });
});

module.exports = {
  getUser,
  registerUser,
  login,
  logout,
  deleteUser,
  editUser,
  changePassword,
  forgotPassword,
  resetPassword,
};
