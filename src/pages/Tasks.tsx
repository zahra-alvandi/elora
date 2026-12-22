import { useEffect, useMemo, useRef, useState, type FormEvent } from "react";
import {
  Plus,
  Search,
  CalendarDays,
  Check,
  Circle,
  Pencil,
  Trash2,
  X,
  ListTodo,
  CheckCircle2,
  Sparkles,
} from "lucide-react";

type Priority = "low" | "medium" | "high";

type Task = {
  id: string;
  title: string;
  description: string;
  dueDate: string;
  priority: Priority;
  completed: boolean;
  createdAt: string;
};

type Filter = "all" | "today" | "upcoming" | "completed";

const STORAGE_KEY = "elora-tasks";

const priorityLabels: Record<Priority, string> = {
  low: "کم",
  medium: "متوسط",
  high: "زیاد",
};

const priorityStyles: Record<Priority, string> = {
  low: "bg-background text-muted",
  medium:
    "bg-[#D9CDBB]/40 text-[#8B7359] dark:bg-[#D9CDBB]/10 dark:text-[#D9CDBB]",
  high: "bg-[#B77C64]/15 text-[#B77C64]",
};

const getLocalDate = () => {
  const date = new Date();
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
};

const formatDate = (date: string) => {
  if (!date) return "بدون تاریخ";

  return new Intl.DateTimeFormat("fa-IR", {
    day: "numeric",
    month: "long",
  }).format(new Date(`${date}T12:00:00`));
};

const getInitialTasks = (): Task[] => {
  try {
    const saved = localStorage.getItem(STORAGE_KEY);
    return saved ? JSON.parse(saved) : [];
  } catch {
    return [];
  }
};

const emptyForm = {
  title: "",
  description: "",
  dueDate: getLocalDate(),
  priority: "medium" as Priority,
};

export default function Tasks() {
  const [tasks, setTasks] = useState<Task[]>(getInitialTasks);
  const [filter, setFilter] = useState<Filter>("all");
  const [search, setSearch] = useState("");
  const [showForm, setShowForm] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [form, setForm] = useState(emptyForm);
  const [showDescription, setShowDescription] = useState(false);
  const [isClosing, setIsClosing] = useState(false);
  const closeTimerRef = useRef<ReturnType<typeof window.setTimeout> | null>(
    null,
  );

  useEffect(() => {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(tasks));
  }, [tasks]);

  useEffect(() => {
    return () => {
      if (closeTimerRef.current !== null) {
        window.clearTimeout(closeTimerRef.current);
      }
    };
  }, []);

  const today = getLocalDate();

  const todayTasks = tasks.filter(
    (task) => task.dueDate === today && !task.completed,
  );

  const completedTasks = tasks.filter((task) => task.completed);

  const progress =
    tasks.length > 0
      ? Math.round((completedTasks.length / tasks.length) * 100)
      : 0;

  const filteredTasks = useMemo(() => {
    return tasks.filter((task) => {
      const matchesSearch =
        task.title.toLowerCase().includes(search.toLowerCase()) ||
        task.description.toLowerCase().includes(search.toLowerCase());

      let matchesFilter = true;

      if (filter === "today") {
        matchesFilter = task.dueDate === today && !task.completed;
      }

      if (filter === "upcoming") {
        matchesFilter = task.dueDate > today && !task.completed;
      }

      if (filter === "completed") {
        matchesFilter = task.completed;
      }

      return matchesSearch && matchesFilter;
    });
  }, [tasks, filter, search, today]);

  const openCreateForm = () => {
    if (closeTimerRef.current !== null) {
      window.clearTimeout(closeTimerRef.current);
      closeTimerRef.current = null;
    }

    setIsClosing(false);
    setEditingId(null);
    setForm({ ...emptyForm, dueDate: today });
    setShowDescription(false);
    setShowForm(true);
  };

  const openEditForm = (task: Task) => {
    if (closeTimerRef.current !== null) {
      window.clearTimeout(closeTimerRef.current);
      closeTimerRef.current = null;
    }

    setIsClosing(false);
    setEditingId(task.id);
    setForm({
      title: task.title,
      description: task.description,
      dueDate: task.dueDate,
      priority: task.priority,
    });
    setShowDescription(Boolean(task.description));
    setShowForm(true);
  };

  const closeComposer = () => {
    if (closeTimerRef.current !== null) {
      window.clearTimeout(closeTimerRef.current);
    }

    setIsClosing(true);

    closeTimerRef.current = window.setTimeout(() => {
      setShowForm(false);
      setIsClosing(false);
      setEditingId(null);
      setForm({ ...emptyForm, dueDate: getLocalDate() });
      setShowDescription(false);
      closeTimerRef.current = null;
    }, 180);
  };

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();

    const title = form.title.trim();
    if (!title) return;

    if (editingId) {
      setTasks((current) =>
        current.map((task) =>
          task.id === editingId ? { ...task, ...form, title } : task,
        ),
      );
    } else {
      const newTask: Task = {
        id: crypto.randomUUID(),
        ...form,
        title,
        completed: false,
        createdAt: new Date().toISOString(),
      };

      setTasks((current) => [newTask, ...current]);
    }

    closeComposer();
  };

  const toggleTask = (id: string) => {
    setTasks((current) =>
      current.map((task) =>
        task.id === id ? { ...task, completed: !task.completed } : task,
      ),
    );
  };

  const deleteTask = (id: string) => {
    setTasks((current) => current.filter((task) => task.id !== id));
  };

  const filters: { label: string; value: Filter }[] = [
    { label: "همه وظایف", value: "all" },
    { label: "امروز", value: "today" },
    { label: "آینده", value: "upcoming" },
    { label: "انجام‌شده", value: "completed" },
  ];

  return (
    <div className="mx-auto max-w-[1400px] space-y-8">
      {/* Page Intro */}
      <section className="flex flex-col justify-between gap-5 border-b border-border pb-7 sm:flex-row sm:items-end">
        <div>
          <p className="mb-3 text-[10px] tracking-widest text-muted">
            ORGANIZE YOUR LIFE
          </p>
          <h1 className="text-3xl font-medium tracking-tight md:text-4xl">
            وظایف <span className="text-primary">من</span>
          </h1>
          <p className="mt-3 text-xs leading-7 text-muted">
            کارهای مهمت رو مشخص کن و قدم‌به‌قدم پیش برو.
          </p>
        </div>

        <button
          onClick={openCreateForm}
          className="flex items-center justify-center gap-2 rounded-lg bg-primary px-5 py-3 text-xs font-medium text-white transition-opacity hover:opacity-85"
        >
          <Plus size={17} />
          وظیفه جدید
        </button>
      </section>

      {/* Statistics */}
      <section className="grid grid-cols-1 gap-5 sm:grid-cols-3">
        <div className="border-r-2 border-primary py-2 pr-4">
          <p className="text-xs text-muted">کل وظایف</p>
          <p className="mt-2 text-3xl font-medium tabular-nums">
            {tasks.length}
          </p>
        </div>

        <div className="border-r-2 border-[#B77C64] py-2 pr-4">
          <p className="text-xs text-muted">وظایف امروز</p>
          <p className="mt-2 text-3xl font-medium tabular-nums">
            {todayTasks.length}
          </p>
        </div>

        <div className="border-r-2 border-primary/50 py-2 pr-4">
          <p className="text-xs text-muted">تکمیل‌شده</p>
          <p className="mt-2 text-3xl font-medium tabular-nums">
            {completedTasks.length}
          </p>
        </div>
      </section>

      {/* Progress */}
      <section className="rounded-xl border border-border bg-surface p-5 md:p-6">
        <div className="mb-4 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Sparkles size={17} className="text-primary" />
            <span className="text-sm font-medium">پیشرفت وظایف</span>
          </div>
          <span className="text-sm font-semibold text-primary">
            {progress}٪
          </span>
        </div>

        <div className="h-2 overflow-hidden rounded-lg bg-background">
          <div
            className="h-full rounded-lg bg-primary transition-all duration-500"
            style={{ width: `${progress}%` }}
          />
        </div>

        <p className="mt-3 text-[11px] text-muted">
          {tasks.length === 0
            ? "هنوز وظیفه‌ای ثبت نکردی. از یک قدم کوچک شروع کن."
            : `${completedTasks.length} وظیفه از ${tasks.length} وظیفه تکمیل شده است.`}
        </p>
      </section>

      {/* Task Form */}

      {/* Task Composer */}
      {showForm && (
        <section
          className={`overflow-hidden rounded-lg border border-border bg-surface ${
            isClosing ? "composer-exit" : "composer-enter"
          }`}
        >
          <form onSubmit={handleSubmit}>
            <div className="flex items-center justify-between border-b border-border px-5 py-4">
              <div>
                <p className="text-[10px] tracking-widest text-muted">
                  {editingId ? "EDIT TASK" : "NEW TASK"}
                </p>
                <h2 className="mt-1 text-sm font-medium">
                  {editingId ? "ویرایش وظیفه" : "یک قدم جدید بردار"}
                </h2>
              </div>

              <button
                type="button"
                onClick={closeComposer}
                aria-label="بستن"
                className="rounded-lg p-2 text-muted transition-colors hover:bg-background hover:text-text"
              >
                <X size={17} />
              </button>
            </div>

            <div className="px-5 py-5 md:px-6">
              <input
                autoFocus
                required
                value={form.title}
                onChange={(e) => setForm({ ...form, title: e.target.value })}
                placeholder="الان چه کاری می‌خوای انجام بدی؟"
                className="w-full bg-transparent text-base font-medium text-text outline-none placeholder:text-muted/50 md:text-lg"
              />

              <div
                className={`grid transition-all duration-300 ease-in-out ${
                  showDescription
                    ? "grid-rows-[1fr] opacity-100"
                    : "grid-rows-[0fr] opacity-0"
                }`}
              >
                <div className="min-h-0 overflow-hidden">
                  <textarea
                    rows={2}
                    value={form.description}
                    onChange={(e) =>
                      setForm({ ...form, description: e.target.value })
                    }
                    placeholder="جزئیات یا یادداشت کوتاه درباره این وظیفه..."
                    className="mt-4 w-full resize-none border-t border-border bg-transparent pt-4 text-xs leading-7 text-text outline-none placeholder:text-muted/50"
                  />
                </div>
              </div>
            </div>

            <div className="flex flex-wrap items-center justify-between gap-3 border-t border-border bg-background/40 px-5 py-3 md:px-6">
              <div className="flex flex-wrap items-center gap-2">
                <label className="flex cursor-pointer items-center gap-2 rounded-lg border border-border px-3 py-2 text-xs text-muted transition-colors hover:bg-surface hover:text-text">
                  <CalendarDays size={14} />
                  <input
                    type="date"
                    value={form.dueDate}
                    onChange={(e) =>
                      setForm({ ...form, dueDate: e.target.value })
                    }
                    className="w-[112px] bg-transparent text-xs outline-none"
                  />
                </label>

                <label className="flex items-center gap-2 rounded-lg border border-border px-3 py-2 text-xs text-muted">
                  <span>اولویت</span>
                  <select
                    value={form.priority}
                    onChange={(e) =>
                      setForm({
                        ...form,
                        priority: e.target.value as Priority,
                      })
                    }
                    className="cursor-pointer bg-transparent text-xs text-text outline-none"
                  >
                    <option value="low">کم</option>
                    <option value="medium">متوسط</option>
                    <option value="high">زیاد</option>
                  </select>
                </label>

                <button
                  type="button"
                  onClick={() => setShowDescription((value) => !value)}
                  className={`rounded-lg border px-3 py-2 text-xs transition-colors ${
                    showDescription
                      ? "border-primary/30 bg-primary/10 text-primary"
                      : "border-border text-muted hover:bg-surface hover:text-text"
                  }`}
                >
                  {showDescription ? "بستن توضیحات" : "+ توضیحات"}
                </button>
              </div>

              <button
                type="submit"
                className="flex items-center gap-2 rounded-lg bg-primary px-5 py-2.5 text-xs font-medium text-white transition-opacity hover:opacity-85"
              >
                <Plus size={15} />
                {editingId ? "ذخیره تغییرات" : "افزودن وظیفه"}
              </button>
            </div>
          </form>
        </section>
      )}

      {/* Task List */}
      <section>
        <div className="mb-6 flex flex-col justify-between gap-5 lg:flex-row lg:items-center">
          <div>
            <p className="mb-1 text-[10px] tracking-widest text-muted">
              YOUR TASKS
            </p>
            <h2 className="text-xl font-semibold">فهرست وظایف</h2>
          </div>

          <div className="relative w-full lg:max-w-xs">
            <Search
              size={17}
              className="absolute right-3 top-1/2 -translate-y-1/2 text-muted"
            />
            <input
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="جستجو در وظایف..."
              className="w-full rounded-lg border border-border bg-surface py-3 pr-10 pl-4 text-xs outline-none focus:border-primary"
            />
          </div>
        </div>

        {/* Filters */}
        <div className="mb-5 flex gap-2 overflow-x-auto border-b border-border pb-3">
          {filters.map((item) => (
            <button
              key={item.value}
              onClick={() => setFilter(item.value)}
              className={`shrink-0 rounded-lg px-4 py-2 text-xs transition-colors ${
                filter === item.value
                  ? "bg-primary text-white"
                  : "text-muted hover:bg-surface hover:text-text"
              }`}
            >
              {item.label}
            </button>
          ))}
        </div>

        {/* Items */}
        {filteredTasks.length > 0 ? (
          <div className="grid gap-3">
            {filteredTasks.map((task) => (
              <article
                key={task.id}
                className={`group flex items-start gap-3 rounded-lg border border-border bg-surface p-4 transition-all duration-200 hover:-translate-y-0.5 hover:border-primary/30 hover:shadow-sm sm:gap-4 sm:p-5 ${
                  task.completed ? "opacity-70" : ""
                }`}
              >
                <button
                  onClick={() => toggleTask(task.id)}
                  aria-label={
                    task.completed
                      ? "علامت‌گذاری به‌عنوان انجام‌نشده"
                      : "تکمیل وظیفه"
                  }
                  className="mt-0.5 shrink-0 rounded-lg text-muted transition-all duration-200 hover:scale-110 hover:text-primary"
                >
                  {task.completed ? (
                    <CheckCircle2 size={21} className="text-primary" />
                  ) : (
                    <Circle size={21} strokeWidth={1.5} />
                  )}
                </button>

                <div
                  className={`min-w-0 flex-1 border-r-2 pr-3 sm:pr-4 ${
                    task.priority === "high"
                      ? "border-[#B77C64]"
                      : task.priority === "medium"
                        ? "border-[#D9CDBB]"
                        : "border-border"
                  }`}
                >
                  <h3
                    className={`text-sm font-medium transition-colors ${
                      task.completed ? "text-muted line-through" : "text-text"
                    }`}
                  >
                    {task.title}
                  </h3>

                  {task.description && (
                    <p className="mt-2 line-clamp-2 text-xs leading-6 text-muted">
                      {task.description}
                    </p>
                  )}

                  <div className="mt-3 flex flex-wrap items-center gap-x-3 gap-y-2">
                    <span className="flex items-center gap-1.5 text-[10px] text-muted">
                      <CalendarDays size={13} />
                      {formatDate(task.dueDate)}
                    </span>

                    <span
                      className={`rounded-lg px-2 py-1 text-[10px] ${priorityStyles[task.priority]}`}
                    >
                      اولویت {priorityLabels[task.priority]}
                    </span>

                    {task.dueDate < today && !task.completed && (
                      <span className="rounded-lg bg-[#B77C64]/10 px-2 py-1 text-[10px] text-[#B77C64]">
                        سررسید گذشته
                      </span>
                    )}

                    {task.completed && (
                      <span className="text-[10px] text-primary">
                        تکمیل‌شده
                      </span>
                    )}
                  </div>
                </div>

                <div className="flex shrink-0 items-center gap-0.5 opacity-100 transition-opacity sm:opacity-0 sm:group-hover:opacity-100 sm:group-focus-within:opacity-100">
                  <button
                    onClick={() => openEditForm(task)}
                    aria-label="ویرایش وظیفه"
                    className="rounded-lg p-2 text-muted transition-colors hover:bg-background hover:text-primary"
                  >
                    <Pencil size={15} />
                  </button>

                  <button
                    onClick={() => deleteTask(task.id)}
                    aria-label="حذف وظیفه"
                    className="rounded-lg p-2 text-muted transition-colors hover:bg-[#B77C64]/10 hover:text-[#B77C64]"
                  >
                    <Trash2 size={15} />
                  </button>
                </div>
              </article>
            ))}
          </div>
        ) : (
          <div className="flex min-h-64 flex-col items-center justify-center rounded-xl border border-dashed border-border px-5 text-center">
            <div className="mb-4 flex h-12 w-12 items-center justify-center rounded-lg bg-primary/10 text-primary">
              {filter === "completed" ? (
                <Check size={22} />
              ) : (
                <ListTodo size={22} />
              )}
            </div>

            <h3 className="text-sm font-medium">
              {search
                ? "وظیفه‌ای پیدا نشد"
                : filter === "completed"
                  ? "هنوز وظیفه‌ای تکمیل نشده"
                  : filter === "today"
                    ? "برای امروز وظیفه‌ای نداری"
                    : filter === "upcoming"
                      ? "وظیفه آینده‌ای ثبت نشده"
                      : "هنوز وظیفه‌ای ثبت نکردی"}
            </h3>

            <p className="mt-2 max-w-xs text-xs leading-6 text-muted">
              {search
                ? "عبارت جستجو رو تغییر بده و دوباره امتحان کن."
                : "با ثبت اولین وظیفه، برنامه‌ریزی روزانه‌ات رو شروع کن."}
            </p>

            {!search && filter !== "completed" && (
              <button
                onClick={openCreateForm}
                className="mt-5 flex items-center gap-2 rounded-lg bg-primary px-4 py-2.5 text-xs text-white hover:opacity-85"
              >
                <Plus size={15} />
                افزودن وظیفه
              </button>
            )}
          </div>
        )}
      </section>
    </div>
  );
}
