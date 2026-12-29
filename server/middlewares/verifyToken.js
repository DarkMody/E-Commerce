const jwt = require("jsonwebtoken");
const appError = require("../utils/appError");
const httpStatusText = require("../utils/httpStatusText");
const generateToken = require("../utils/generateToken");
const pool = require("../config/db");

async function verifyToken(req, res, next) {
  const accessToken = req.cookies?.accessToken;
  const refreshToken = req.cookies?.refreshToken;
  const trustedToken = req.cookies?.trustedToken;
  if (!accessToken && !refreshToken) {
    const error = appError.create("Please login", 401, httpStatusText.FAIL);
    return next(error);
  }
  try {
    if (trustedToken) {
      const decodedTrustedToken = jwt.verify(
        trustedToken,
        process.env.JWT_SECRET,
        { ignoreExpiration: true },
      );
      const tokenHash = require("../utils/sha256")(decodedTrustedToken.token);
      const blockedToken = await pool.query(
        "SELECT * FROM blocked_tokens WHERE token_hash = $1",
        [tokenHash],
      );
      if (blockedToken.rows.length > 0) {
        const error = appError.create(
          "The owner of the account blocked this device. Please login again.",
          403,
          httpStatusText.FAIL,
        );
        return next(error);
      }
    } else throw new Error("No trusted token found plz login");
  } catch (err) {
    const error = appError.create(err.message, 401, httpStatusText.FAIL);
    return next(error);
  }
  if (accessToken) {
    try {
      const user = jwt.verify(accessToken, process.env.JWT_SECRET);
      req.currentUser = user;
      return next();
    } catch (err) {
      if (err.name !== "TokenExpiredError") {
        const error = appError.create(
          "Invalid token",
          401,
          httpStatusText.FAIL,
        );
        return next(error);
      }
    }
  }

  if (!refreshToken) {
    const error = appError.create("Please login", 401, httpStatusText.FAIL);
    return next(error);
  }
  try {
    const verify = jwt.verify(refreshToken, process.env.JWT_SECRET);
    const id = verify.id;
    const data = await pool.query(
      "select u_id,name,email,role,created_at,image from users where u_id = $1",
      [id],
    );
    const token = await generateToken(data.rows[0], res);
    const user = jwt.verify(token, process.env.JWT_SECRET);
    req.currentUser = user;
    next();
  } catch (err) {
    res.clearCookie("accessToken");
    res.clearCookie("refreshToken");
    res.clearCookie("trustedToken");
    const error = appError.create("Please login", 401, httpStatusText.FAIL);
    return next(error);
  }
}

module.exports = verifyToken;
