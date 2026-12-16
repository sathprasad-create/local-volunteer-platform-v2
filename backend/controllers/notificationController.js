const Notification = require("../models/Notification");

// Get notifications for the logged-in volunteer
const getMyNotifications = async (req, res) => {
  try {
    const notifications = await Notification.find({
      volunteer: req.user._id,
    }).sort({ createdAt: -1 });

    res.status(200).json(notifications);
  } catch (error) {
    console.error("Notification retrieval failed:", error);
    res.status(500).json({
      message: "Failed to retrieve notifications",
    });
  }
};

module.exports = { getMyNotifications };
