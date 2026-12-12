const router = require("express").Router();
const limit = require("../middlewares/rateLimiters");
const otpController = require("../controllers/otpController");
const { validateEmail } = require("../middlewares/validations");

router.post(
  "/otp/verify",
  limit.OTP,
  validateEmail("email"),
  otpController.verify,
);

router.post(
  "/otp/resend",
  limit.OTP,
  validateEmail("email"),
  otpController.resend,
);

module.exports = router;
