const express = require("express");
const { protect, authorise } = require("../middleware/authMiddleware");
const { getMyNotifications } = require("../controllers/notificationController");

const router = express.Router();

// Only authenticated volunteers can view their notifications
router.get("/mine", protect, authorise("volunteer"), getMyNotifications);

module.exports = router;
