const router = require("express").Router();
const limit = require("../middleware/rateLimiters");
const otpController = require("../controllers/otpController");

module.exports = router;
