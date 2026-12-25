const router = require("express").Router();
const verifyToken = require("../middlewares/verifyToken");
const {
  getLinkedDevices,
  unlinkDevice,
  unlinkAllDevices,
} = require("../controllers/linkedDeviceController");

router.get("/linked-devices", verifyToken, getLinkedDevices);
router.delete("/unlink/:d_id", verifyToken, unlinkDevice);
router.delete("/unlink-all", verifyToken, unlinkAllDevices);

module.exports = router;
