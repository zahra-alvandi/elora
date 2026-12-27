import { useEffect, useMemo, useState } from "react";
import {
  Sparkles,
  ArrowLeft,
  CheckCircle2,
  Circle,
  Plus,
  ArrowUpLeft,
  Clock3,
} from "lucide-react";
import { useNavigate } from "react-router-dom";
import { getCurrentUser } from "../utils/auth";

type Task = {
  id: string;
  title: string;
  description: string;
  dueDate: string;
  priority: "low" | "medium" | "high";
  completed: boolean;
  createdAt: string;
};

const getLocalDate = () => {
  const date = new Date();
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");

  return `${year}-${month}-${day}`;
};

const formatTime = (date: string) => {
  if (!date) return "--:--";

  const parsedDate = new Date(date);

  if (Number.isNaN(parsedDate.getTime())) return "--:--";

  return new Intl.DateTimeFormat("fa-IR", {
    hour: "2-digit",
    minute: "2-digit",
  }).format(parsedDate);
};

export default function Dashboard() {
  const navigate = useNavigate();

  const [tasks, setTasks] = useState<Task[]>([]);
  const [userName, setUserName] = useState("");

  const today = getLocalDate();

  const todayLabel = new Intl.DateTimeFormat("fa-IR", {
    weekday: "long",
    day: "numeric",
    month: "long",
  }).format(new Date());

  useEffect(() => {
    const loadData = () => {
      try {
        const savedTasks = localStorage.getItem("elora-tasks");
        const parsedTasks = savedTasks ? JSON.parse(savedTasks) : [];

        setTasks(Array.isArray(parsedTasks) ? parsedTasks : []);
      } catch {
        setTasks([]);
      }

      const user = getCurrentUser();
      setUserName(user?.name?.trim() || "دوست من");
    };

    loadData();

    window.addEventListener("storage", loadData);
    window.addEventListener("elora-user-updated", loadData);

    return () => {
      window.removeEventListener("storage", loadData);
      window.removeEventListener("elora-user-updated", loadData);
    };
  }, []);

  const todayTasks = useMemo(() => {
    return tasks
      .filter((task) => task.dueDate === today)
      .sort((a, b) => a.createdAt.localeCompare(b.createdAt));
  }, [tasks, today]);

  const completedTasks = todayTasks.filter((task) => task.completed).length;
  const totalTasks = todayTasks.length;

  const progress =
    totalTasks === 0 ? 0 : Math.round((completedTasks / totalTasks) * 100);

  const scheduledHours = 0;

  return (
    <div className="mx-auto mb-14 max-w-[1400px] space-y-10">
      {/* Welcome */}
      <section className="relative overflow-hidden border-b border-border pb-9 pt-3">
        <div className="relative z-10 max-w-2xl">
          <div className="mb-6 flex items-center gap-3">
            <span className="h-px w-8 bg-primary" />
            <p className="text-[11px] tracking-widest text-muted">
              {todayLabel}
            </p>
          </div>

          <h1 className="text-4xl font-medium leading-[1.6] tracking-tight md:text-5xl">
            سلام، <span className="text-primary">{userName}</span>
            <br />
            روزت رو با آرامش شروع کن.
          </h1>

          <p className="mt-4 text-sm leading-8 text-muted">
            هر قدم کوچیک، بخشی از مسیریه که برای خودت می‌سازی.
          </p>
        </div>

        <div className="pointer-events-none absolute -left-5 -top-12 hidden h-64 w-64 items-center justify-center rounded-full border border-primary/10 md:flex">
          <div className="h-48 w-48 rounded-full border border-primary/15" />
          <div className="absolute h-32 w-32 rounded-full border border-primary/20" />
          <div className="absolute left-10 top-20 h-3 w-3 rounded-full bg-primary/30" />
        </div>
      </section>

      {/* Overview */}
      <section>
        <div className="mb-5 flex items-center justify-between">
          <h2 className="text-sm font-semibold">نگاهی به امروز</h2>
          <span className="text-[11px] text-muted">خلاصه فعالیت‌ها</span>
        </div>

        <div className="grid grid-cols-1 gap-8 border-y border-border py-6 sm:grid-cols-3">
          <div className="sm:border-l sm:border-border sm:pl-6">
            <p className="text-xs text-muted">وظایف انجام‌شده</p>
            <div className="mt-3 flex items-baseline gap-2">
              <span className="text-3xl font-medium">
                {completedTasks.toLocaleString("fa-IR")}
              </span>
              <span className="text-sm text-muted">
                از {totalTasks.toLocaleString("fa-IR")} وظیفه
              </span>
            </div>
          </div>

          <div className="sm:border-l sm:border-border sm:pl-6">
            <p className="text-xs text-muted">زمان برنامه‌ریزی‌شده</p>
            <div className="mt-3 flex items-baseline gap-2">
              <span className="text-3xl font-medium">
                {scheduledHours.toLocaleString("fa-IR")}
              </span>
              <span className="text-sm text-muted">ساعت</span>
            </div>
          </div>

          <div>
            <div className="flex items-center justify-between">
              <p className="text-xs text-muted">پیشرفت روزانه</p>
              <span className="text-sm font-medium text-primary">
                {progress.toLocaleString("fa-IR")}٪
              </span>
            </div>

            <div className="mt-5 h-1.5 overflow-hidden rounded-lg bg-background">
              <div
                className="h-full rounded-lg bg-primary transition-all duration-500"
                style={{ width: `${progress}%` }}
              />
            </div>

            <p className="mt-2 text-[10px] text-muted">
              {totalTasks === 0
                ? "برای امروز وظیفه‌ای ثبت نکردی."
                : "قدم‌های کوچیکت رو ادامه بده."}
            </p>
          </div>
        </div>
      </section>

      {/* Main Content */}
      <section className="grid grid-cols-1 gap-8 xl:grid-cols-[1.4fr_0.8fr]">
        {/* Today's Tasks */}
        <div>
          <div className="mb-6 flex items-center justify-between">
            <div>
              <p className="mb-1 text-[10px] tracking-widest text-muted">
                YOUR DAY
              </p>
              <h2 className="text-xl font-semibold">برنامه امروز</h2>
            </div>

            <button
              onClick={() => navigate("/tasks")}
              className="flex items-center gap-2 text-xs text-primary transition-opacity hover:opacity-70"
            >
              <Plus size={15} />
              افزودن وظیفه
            </button>
          </div>

          <div className="divide-y divide-border border-y border-border">
            {todayTasks.length > 0 ? (
              todayTasks.map((task, index) => (
                <div key={task.id} className="flex items-center gap-4 py-5">
                  <span className="w-12 text-xs tabular-nums text-muted">
                    <Clock3 size={14} />
                  </span>

                  <div className="h-8 w-px bg-border" />

                  {task.completed ? (
                    <CheckCircle2 size={19} className="text-primary" />
                  ) : (
                    <Circle size={19} className="text-muted/50" />
                  )}

                  <span
                    className={`flex-1 text-sm ${
                      task.completed ? "text-muted line-through" : "text-text"
                    }`}
                  >
                    {task.title}
                  </span>

                  <span className="text-[10px] text-muted">
                    {String(index + 1).padStart(2, "0")}
                  </span>
                </div>
              ))
            ) : (
              <div className="py-12 text-center">
                <p className="text-sm text-muted">
                  هنوز وظیفه‌ای برای امروز ثبت نکردی.
                </p>

                <button
                  onClick={() => navigate("/tasks")}
                  className="mt-4 text-xs text-primary hover:opacity-70"
                >
                  اولین وظیفه‌ات رو اضافه کن
                </button>
              </div>
            )}
          </div>

          <button
            onClick={() => navigate("/tasks")}
            className="mt-5 flex items-center gap-2 text-xs text-muted transition-colors hover:text-primary"
          >
            مشاهده همه وظایف
            <ArrowUpLeft size={14} />
          </button>
        </div>

        {/* AI Assistant */}
        <div className="relative flex min-h-[300px] flex-col overflow-hidden bg-[#E9EDE4] p-7 text-[#292B26] dark:bg-[#343D31] dark:text-[#F5F2EA] md:p-8">
          <div className="absolute -left-16 -top-16 h-48 w-48 rounded-full border border-[#89977C]/20" />
          <div className="absolute -left-8 -top-8 h-32 w-32 rounded-full border border-[#89977C]/20" />

          <div className="relative z-10 flex items-center gap-2">
            <Sparkles size={17} className="text-primary" />
            <span className="text-[10px] tracking-widest">
              ELORA INTELLIGENCE
            </span>
          </div>

          <div className="relative z-10 my-auto py-10">
            <h2 className="text-2xl font-medium leading-relaxed">
              امروز چطور
              <br />
              می‌تونم کمکت کنم؟
            </h2>

            <p className="mt-4 max-w-xs text-xs leading-7 opacity-70">
              ایده‌هات رو به برنامه تبدیل کن، کارهات رو اولویت‌بندی کن و با
              تمرکز بیشتری پیش برو.
            </p>
          </div>

          <button
            onClick={() => navigate("/assistant")}
            className="relative z-10 flex w-fit items-center gap-3 border-b border-current/30 pb-2 text-xs transition-opacity hover:opacity-60"
          >
            گفتگو با دستیار
            <ArrowLeft size={15} />
          </button>
        </div>
      </section>

      {/* Footer note */}
      <section className="flex items-center justify-between border-t border-border pt-5">
        <p className="text-[11px] text-muted">
          لازم نیست همه‌چیز رو امروز انجام بدی.
        </p>
        <Sparkles size={15} className="text-primary/60" />
      </section>
    </div>
  );
}
