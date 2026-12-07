const ApplicationStatusPublisher = require("./ApplicationStatusPublisher");
const NotificationObserver = require("./NotificationObserver");

const publisher = new ApplicationStatusPublisher();

// Register the notification observer
publisher.subscribe(new NotificationObserver());

module.exports = publisher;
