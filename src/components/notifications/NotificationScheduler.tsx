import { useEffect } from "react";
import { generateScheduledNotifications } from "../../utils/notificationService";

export default function NotificationScheduler() {
  useEffect(() => {
    const checkNotifications = () => {
      generateScheduledNotifications();
    };

    checkNotifications();

    const interval = window.setInterval(checkNotifications, 30_000);

    const handleVisibilityChange = () => {
      if (document.visibilityState === "visible") {
        checkNotifications();
      }
    };

    window.addEventListener("focus", checkNotifications);
    document.addEventListener("visibilitychange", handleVisibilityChange);

    return () => {
      window.clearInterval(interval);
      window.removeEventListener("focus", checkNotifications);
      document.removeEventListener("visibilitychange", handleVisibilityChange);
    };
  }, []);

  return null;
}
