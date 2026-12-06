const { createClient } = require("redis");

const redisConnect = createClient({ url: process.env.REDIS_URL });

redisConnect.on("error", (err) =>
  console.error("Redis Connection Error:", err),
);

module.exports = redisConnect;
