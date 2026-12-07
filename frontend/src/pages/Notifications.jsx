import { useEffect, useState } from "react";
import axiosInstance from "../axiosConfig";
import { useAuth } from "../context/AuthContext";

const Notifications = () => {
  const { user } = useAuth();
  const [notifications, setNotifications] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    const loadNotifications = async () => {
      try {
        const response = await axiosInstance.get("/api/notifications/mine", {
          headers: {
            Authorization: `Bearer ${user.token}`,
          },
        });

        setNotifications(response.data);
      } catch (err) {
        setError("Could not load notifications.");
      } finally {
        setLoading(false);
      }
    };

    loadNotifications();
  }, [user.token]);

  return (
    <div className="max-w-3xl mx-auto mt-10 px-4">
      <h1 className="text-2xl font-bold mb-6">My Notifications</h1>

      {loading && <p>Loading notifications...</p>}

      {error && <p className="text-red-600 mb-4">{error}</p>}

      {!loading && !error && notifications.length === 0 && (
        <div className="border rounded p-6 text-center">
          <p className="text-gray-600">You have no notifications yet.</p>
        </div>
      )}

      {!loading &&
        !error &&
        notifications.map((notification) => (
          <div
            key={notification._id}
            className="border rounded p-4 mb-3 bg-white shadow-sm"
          >
            <p className="font-medium">{notification.message}</p>

            <p className="text-sm text-gray-500 mt-2">
              {new Date(notification.createdAt).toLocaleString()}
            </p>

            {!notification.isRead && (
              <span className="text-blue-600 text-sm">New</span>
            )}
          </div>
        ))}
    </div>
  );
};

export default Notifications;
