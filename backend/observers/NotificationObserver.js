const Notification = require("../models/Notification");

class NotificationObserver {
  async update(application, status) {
    if (!["approved", "rejected"].includes(status)) {
      return;
    }

    const message =
      status === "approved"
        ? "Your volunteer application has been approved."
        : "Your volunteer application has been rejected.";

    await Notification.create({
      volunteer: application.volunteer,
      application: application._id,
      message,
      isRead: false,
    });
  }
}

module.exports = NotificationObserver;
