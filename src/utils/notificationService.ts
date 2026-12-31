export type NotificationType = "task" | "habit" | "system";

export type Notification = {
  id: string;
  title: string;
  description: string;
  time: string;
  type: NotificationType;
  read: boolean;
  sourceId?: string;
  dateKey?: string;
};

type Task = {
  id: string;
  title: string;
  dueDate: string;
  completed: boolean;
};

type Habit = {
  id: string;
  title: string;
  time: string;
  days: number[];
  completedDates: string[];
};

type NotificationSettings = {
  taskReminders: boolean;
  habitReminders: boolean;
  dailySummary: boolean;
};

const NOTIFICATIONS_KEY = "elora-notifications";
const TASKS_KEY = "elora-tasks";
const HABITS_KEY = "elora-habits-v2";
const SETTINGS_KEY = "elora-settings";

const defaultSettings: NotificationSettings = {
  taskReminders: true,
  habitReminders: true,
  dailySummary: false,
};

function getDateKey(date = new Date()) {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");

  return `${year}-${month}-${day}`;
}

function readStorage<T>(key: string, fallback: T): T {
  try {
    const saved = localStorage.getItem(key);
    return saved ? (JSON.parse(saved) as T) : fallback;
  } catch {
    return fallback;
  }
}

export function getNotifications(): Notification[] {
  return readStorage<Notification[]>(NOTIFICATIONS_KEY, []);
}

export function saveNotifications(notifications: Notification[]) {
  localStorage.setItem(NOTIFICATIONS_KEY, JSON.stringify(notifications));

  window.dispatchEvent(new Event("elora-notifications-updated"));
}

export function addNotification(
  notification: Omit<Notification, "id" | "read" | "time">,
) {
  const notifications = getNotifications();

  const alreadyExists = notifications.some(
    (item) =>
      item.sourceId === notification.sourceId &&
      item.dateKey === notification.dateKey &&
      item.type === notification.type,
  );

  if (alreadyExists) return;

  const newNotification: Notification = {
    ...notification,
    id: crypto.randomUUID(),
    read: false,
    time: "همین حالا",
  };

  saveNotifications([newNotification, ...notifications]);
}

export function removeNotification(id: string) {
  saveNotifications(getNotifications().filter((item) => item.id !== id));
}

export function markNotificationAsRead(id: string) {
  saveNotifications(
    getNotifications().map((item) =>
      item.id === id ? { ...item, read: true } : item,
    ),
  );
}

export function markAllNotificationsAsRead() {
  saveNotifications(
    getNotifications().map((item) => ({
      ...item,
      read: true,
    })),
  );
}

export function clearNotifications() {
  saveNotifications([]);
}

export function getTodayKey() {
  return getDateKey();
}

export function generateScheduledNotifications(now = new Date()) {
  const today = getDateKey(now);
  const currentTime = `${String(now.getHours()).padStart(2, "0")}:${String(
    now.getMinutes(),
  ).padStart(2, "0")}`;

  const todayWeekday = (now.getDay() + 1) % 7;

  const tasks = readStorage<Task[]>(TASKS_KEY, []);
  const habits = readStorage<Habit[]>(HABITS_KEY, []);
  const savedSettings = readStorage<Partial<NotificationSettings>>(
    SETTINGS_KEY,
    {},
  );

  const settings = {
    ...defaultSettings,
    ...savedSettings,
  };

  if (settings.taskReminders) {
    tasks.forEach((task) => {
      if (!task.completed && task.dueDate && task.dueDate <= today) {
        addNotification({
          title: "یادآوری وظیفه",
          description: `موعد انجام «${task.title}» رسیده است.`,
          type: "task",
          sourceId: task.id,
          dateKey: today,
        });
      }
    });
  }

  if (settings.habitReminders) {
    habits.forEach((habit) => {
      const isScheduledToday = habit.days.includes(todayWeekday);
      const isTimeReached = habit.time <= currentTime;
      const isCompletedToday = habit.completedDates.includes(today);

      if (isScheduledToday && isTimeReached && !isCompletedToday) {
        addNotification({
          title: "زمان انجام عادت",
          description: `یادت نره عادت «${habit.title}» رو انجام بدی.`,
          type: "habit",
          sourceId: habit.id,
          dateKey: today,
        });
      }
    });
  }
}
