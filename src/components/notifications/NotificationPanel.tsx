import { useEffect, useState } from "react";
import {
  Bell,
  Check,
  CheckCheck,
  Trash2,
  CalendarDays,
  Repeat,
  Sparkles,
  X,
} from "lucide-react";

type NotificationType = "task" | "habit" | "system";

type Notification = {
  id: string;
  title: string;
  description: string;
  time: string;
  type: NotificationType;
  read: boolean;
};

type NotificationSettings = {
  taskReminders: boolean;
  habitReminders: boolean;
  dailySummary: boolean;
};

const STORAGE_KEY = "elora-settings";
const NOTIFICATIONS_STORAGE_KEY = "elora-notifications";

const defaultNotificationSettings: NotificationSettings = {
  taskReminders: true,
  habitReminders: true,
  dailySummary: false,
};

const initialNotifications: Notification[] = [
  {
    id: "1",
    title: "یادآوری وظیفه",
    description: "زمان انجام وظیفه برنامه‌ریزی برای هفته آینده رسیده.",
    time: "۱۰ دقیقه پیش",
    type: "task",
    read: false,
  },
  {
    id: "2",
    title: "زمان عادت روزانه",
    description: "فراموش نکن برای مطالعه امروزت وقت بذاری.",
    time: "۱ ساعت پیش",
    type: "habit",
    read: false,
  },
  {
    id: "3",
    title: "گزارش روزانه آماده است",
    description: "می‌تونی عملکرد امروزت رو در بخش گزارش‌ها ببینی.",
    time: "دیروز",
    type: "system",
    read: true,
  },
];

function getSavedNotifications(): Notification[] {
  try {
    const saved = localStorage.getItem(NOTIFICATIONS_STORAGE_KEY);

    if (!saved) return initialNotifications;

    const parsed = JSON.parse(saved);

    return Array.isArray(parsed) ? parsed : initialNotifications;
  } catch {
    return initialNotifications;
  }
}

const filters = [
  { value: "all", label: "همه" },
  { value: "unread", label: "خوانده‌نشده" },
  { value: "read", label: "خوانده‌شده" },
] as const;

function getNotificationSettings(): NotificationSettings {
  try {
    const saved = localStorage.getItem(STORAGE_KEY);
    const parsed = saved ? JSON.parse(saved) : {};

    return {
      ...defaultNotificationSettings,
      ...parsed,
    };
  } catch {
    return defaultNotificationSettings;
  }
}

export default function NotificationPanel({
  onClose,
}: {
  onClose: () => void;
}) {
  const [notifications, setNotifications] = useState<Notification[]>(
    getSavedNotifications,
  );

  const [filter, setFilter] =
    useState<(typeof filters)[number]["value"]>("all");

  const [notificationSettings, setNotificationSettings] = useState(
    getNotificationSettings,
  );

  useEffect(() => {
    const updateSettings = () => {
      setNotificationSettings(getNotificationSettings());
    };

    window.addEventListener("storage", updateSettings);

    return () => {
      window.removeEventListener("storage", updateSettings);
    };
  }, []);

  useEffect(() => {
    localStorage.setItem(
      NOTIFICATIONS_STORAGE_KEY,
      JSON.stringify(notifications),
    );
  }, [notifications]);

  const enabledNotifications = notifications.filter((notification) => {
    if (notification.type === "task") {
      return notificationSettings.taskReminders;
    }

    if (notification.type === "habit") {
      return notificationSettings.habitReminders;
    }

    return notificationSettings.dailySummary;
  });

  const unreadCount = enabledNotifications.filter(
    (notification) => !notification.read,
  ).length;

  const visibleNotifications = enabledNotifications.filter((notification) => {
    if (filter === "unread") return !notification.read;
    if (filter === "read") return notification.read;
    return true;
  });

  const getIcon = (type: NotificationType) => {
    switch (type) {
      case "task":
        return CalendarDays;
      case "habit":
        return Repeat;
      case "system":
        return Sparkles;
    }
  };

  const markAsRead = (id: string) => {
    setNotifications((prev) =>
      prev.map((notification) =>
        notification.id === id ? { ...notification, read: true } : notification,
      ),
    );
  };

  const markAllAsRead = () => {
    setNotifications((prev) =>
      prev.map((notification) => ({
        ...notification,
        read: true,
      })),
    );
  };

  const deleteNotification = (id: string) => {
    setNotifications((prev) =>
      prev.filter((notification) => notification.id !== id),
    );
  };

  const clearAll = () => {
    setNotifications([]);
  };

  return (
    <div
      dir="rtl"
      className="flex max-h-[min(560px,75vh)] w-full flex-col overflow-hidden rounded-lg border border-border bg-surface shadow-xl"
    >
      {/* Header */}
      <div className="flex items-center justify-between border-b border-border p-4">
        <div>
          <div className="flex items-center gap-2">
            <h3 className="text-sm font-semibold text-text">اعلان‌ها</h3>

            {unreadCount > 0 && (
              <span className="rounded-md bg-primary/10 px-2 py-0.5 text-[10px] font-medium text-primary">
                {unreadCount.toLocaleString("fa-IR")} جدید
              </span>
            )}
          </div>

          <p className="mt-1 text-[11px] text-muted">
            آخرین اتفاقات فضای شخصی تو
          </p>
        </div>

        <button
          onClick={onClose}
          aria-label="بستن اعلان‌ها"
          className="rounded-lg p-2 text-muted transition hover:bg-background hover:text-text"
        >
          <X size={17} />
        </button>
      </div>

      {/* Filters */}
      <div className="flex items-center justify-between gap-1 border-b border-border px-3 py-3">
        <div className="flex min-w-0 flex-1 items-center gap-0.5">
          {filters.map((item) => (
            <button
              key={item.value}
              onClick={() => setFilter(item.value)}
              className={`shrink-0 whitespace-nowrap rounded-md px-2 py-1.5 text-[9px] transition ${
                filter === item.value
                  ? "bg-primary/10 font-medium text-primary"
                  : "text-muted hover:bg-background"
              }`}
            >
              {item.label}
            </button>
          ))}
        </div>

        {unreadCount > 0 && (
          <button
            onClick={markAllAsRead}
            className="flex shrink-0 items-center gap-1 whitespace-nowrap text-[9px] text-primary hover:opacity-70"
          >
            <CheckCheck size={12} />
            خواندن همه
          </button>
        )}
      </div>

      {/* Notifications */}
      <div className="min-h-0 flex-1 overflow-y-auto">
        {visibleNotifications.length > 0 ? (
          visibleNotifications.map((notification) => {
            const Icon = getIcon(notification.type);

            return (
              <div
                key={notification.id}
                className={`group relative flex gap-3 border-b border-border p-4 transition-colors hover:bg-background/70 ${
                  !notification.read ? "bg-primary/[0.035]" : ""
                }`}
              >
                <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-primary/10 text-primary">
                  <Icon size={17} />
                </div>

                <div className="min-w-0 flex-1">
                  <div className="flex items-start justify-between gap-2">
                    <p className="text-xs font-semibold text-text">
                      {notification.title}
                    </p>

                    {!notification.read && (
                      <span className="mt-1 h-1.5 w-1.5 shrink-0 rounded-full bg-primary" />
                    )}
                  </div>

                  <p className="mt-1.5 text-[11px] leading-6 text-muted">
                    {notification.description}
                  </p>

                  <div className="mt-2 flex items-center justify-between">
                    <span className="text-[10px] text-muted/70">
                      {notification.time}
                    </span>

                    <div className="flex items-center gap-1 opacity-100 sm:opacity-0 sm:transition-opacity sm:group-hover:opacity-100">
                      {!notification.read && (
                        <button
                          onClick={() => markAsRead(notification.id)}
                          title="علامت‌گذاری به‌عنوان خوانده‌شده"
                          className="rounded-md p-1.5 text-muted hover:bg-primary/10 hover:text-primary"
                        >
                          <Check size={14} />
                        </button>
                      )}

                      <button
                        onClick={() => deleteNotification(notification.id)}
                        title="حذف اعلان"
                        className="rounded-md p-1.5 text-muted hover:bg-red-500/10 hover:text-red-500"
                      >
                        <Trash2 size={14} />
                      </button>
                    </div>
                  </div>
                </div>
              </div>
            );
          })
        ) : (
          <div className="flex flex-col items-center justify-center px-5 py-12 text-center">
            <div className="flex h-12 w-12 items-center justify-center rounded-lg bg-background text-muted">
              <Bell size={21} strokeWidth={1.5} />
            </div>

            <p className="mt-4 text-sm font-medium text-text">
              {enabledNotifications.length === 0
                ? "همه اعلان‌ها غیرفعال هستند"
                : filter === "unread"
                  ? "اعلان خوانده‌نشده‌ای نداری"
                  : filter === "read"
                    ? "هنوز اعلانی نخوانده‌ای"
                    : "اعلانی وجود نداره"}
            </p>

            <p className="mt-1 text-xs text-muted">
              تنظیمات اعلان‌ها رو از بخش تنظیمات مدیریت کن.
            </p>
          </div>
        )}
      </div>

      {/* Footer */}
      {enabledNotifications.length > 0 && (
        <div className="flex items-center justify-between border-t border-border px-4 py-3">
          <span className="text-[10px] text-muted">
            {enabledNotifications.length.toLocaleString("fa-IR")} اعلان
          </span>

          <button
            onClick={clearAll}
            className="flex items-center gap-1.5 text-[11px] text-muted transition hover:text-red-500"
          >
            <Trash2 size={13} />
            پاک‌کردن همه
          </button>
        </div>
      )}
    </div>
  );
}
