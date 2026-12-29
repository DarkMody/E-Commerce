const jwt = require("jsonwebtoken");
const crypto = require("crypto");
const pool = require("../config/db");
const sha256 = require("./sha256");

module.exports = async (
  payLoad,
  res,
  { generateTrustedToken = false, trustThisDevice = false, req = null } = {},
) => {
  const accessToken = await jwt.sign(
    {
      id: payLoad.u_id,
      name: payLoad.name,
      email: payLoad.email,
      role: payLoad.role,
      created_at: payLoad.created_at,
      image: payLoad.image,
    },
    process.env.JWT_SECRET,
    {
      expiresIn: "15m",
    },
  );
  const refreshToken = await jwt.sign(
    { id: payLoad.u_id },
    process.env.JWT_SECRET,
    {
      expiresIn: "30d",
    },
  );
  // Set cookies
  const isProduction = process.env.NODE_ENV === "production";
  res.cookie("accessToken", accessToken, {
    httpOnly: true,
    secure: isProduction,
    sameSite: isProduction ? "none" : "lax",
    maxAge: 60 * 60 * 1000,
  });
  res.cookie("refreshToken", refreshToken, {
    httpOnly: true,
    secure: isProduction,
    sameSite: isProduction ? "none" : "lax",
    maxAge: 30 * 24 * 60 * 60 * 1000,
  });

  // Generate and store trusted device token
  if (generateTrustedToken) {
    const rawTrustedToken = crypto.randomBytes(32).toString("hex");
    const trustedToken = await jwt.sign(
      { id: payLoad.u_id, token: rawTrustedToken },
      process.env.JWT_SECRET,
      {
        expiresIn: trustThisDevice ? "30d" : "10s",
      },
    );
    await pool.query(
      "DELETE FROM trusted_devices WHERE user_id = $1 AND user_agent = $2",
      [payLoad.u_id, req?.headers?.["user-agent"] || null],
    );
    await pool.query(
      "INSERT INTO trusted_devices(user_id, token_hash, user_agent, ip, expires_at) VALUES($1, $2, $3, $4, $5)",
      [
        payLoad.u_id,
        sha256(rawTrustedToken),
        req?.headers?.["user-agent"] || null,
        req?.ip || null,
        trustThisDevice
          ? new Date(Date.now() + 30 * 24 * 60 * 60 * 1000)
          : new Date(Date.now() + 10 * 1000),
      ],
    );
    res.cookie("trustedToken", trustedToken, {
      httpOnly: true,
      secure: isProduction,
      sameSite: isProduction ? "none" : "lax",
      maxAge: trustThisDevice ? 30 * 24 * 60 * 60 * 1000 : 1000 * 10,
    });
  }

  return accessToken;
};
