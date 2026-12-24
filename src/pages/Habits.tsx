import { useEffect, useMemo, useState, type FormEvent } from "react";
import {
  Plus,
  Clock3,
  CalendarDays,
  Check,
  Trash2,
  Target,
  Flame,
  X,
  Sparkles,
  ArrowUpLeft,
  CheckCircle2,
  Circle,
} from "lucide-react";

type Habit = {
  id: string;
  title: string;
  description: string;
  time: string;
  days: number[];
  completedDates: string[];
};

const STORAGE_KEY = "elora-habits-v2";

const weekDays = [
  "شنبه",
  "یکشنبه",
  "دوشنبه",
  "سه‌شنبه",
  "چهارشنبه",
  "پنجشنبه",
  "جمعه",
];

const getDateKey = (date: Date) => {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
};

const getPersianDay = (date: Date) => (date.getDay() + 1) % 7;

const getWeekDates = () => {
  const today = new Date();
  const start = new Date(today);
  start.setDate(today.getDate() - getPersianDay(today));

  return Array.from({ length: 7 }, (_, index) => {
    const date = new Date(start);
    date.setDate(start.getDate() + index);

    return {
      date,
      key: getDateKey(date),
      day: weekDays[index],
      number: new Intl.DateTimeFormat("fa-IR", {
        day: "numeric",
      }).format(date),
      isToday: getDateKey(date) === getDateKey(today),
    };
  });
};

const formatPersianNumber = (value: number) =>
  new Intl.NumberFormat("fa-IR").format(value);

export default function Habits() {
  const [habits, setHabits] = useState<Habit[]>(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY);
      return saved ? JSON.parse(saved) : [];
    } catch {
      return [];
    }
  });

  const [showForm, setShowForm] = useState(false);
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [time, setTime] = useState("18:00");
  const [selectedDays, setSelectedDays] = useState<number[]>([
    0, 1, 2, 3, 4, 5, 6,
  ]);

  const today = new Date();
  const todayKey = getDateKey(today);
  const todayIndex = getPersianDay(today);

  const weekDates = useMemo(() => getWeekDates(), []);

  useEffect(() => {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(habits));
  }, [habits]);

  const todayHabits = habits
    .filter((habit) => habit.days.includes(todayIndex))
    .sort((a, b) => a.time.localeCompare(b.time));

  const completedToday = todayHabits.filter((habit) =>
    habit.completedDates.includes(todayKey),
  ).length;

  const remainingToday = todayHabits.length - completedToday;

  const progress = todayHabits.length
    ? Math.round((completedToday / todayHabits.length) * 100)
    : 0;

  const toggleDay = (day: number) => {
    setSelectedDays((prev) =>
      prev.includes(day)
        ? prev.filter((item) => item !== day)
        : [...prev, day].sort(),
    );
  };

  const addHabit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();

    if (!title.trim() || selectedDays.length === 0) return;

    const newHabit: Habit = {
      id: crypto.randomUUID(),
      title: title.trim(),
      description: description.trim(),
      time,
      days: selectedDays,
      completedDates: [],
    };

    setHabits((prev) => [...prev, newHabit]);
    setTitle("");
    setDescription("");
    setTime("18:00");
    setSelectedDays([0, 1, 2, 3, 4, 5, 6]);
    setShowForm(false);
  };

  const toggleCompletion = (habit: Habit, dateKey: string) => {
    setHabits((prev) =>
      prev.map((item) => {
        if (item.id !== habit.id) return item;

        const isCompleted = item.completedDates.includes(dateKey);

        return {
          ...item,
          completedDates: isCompleted
            ? item.completedDates.filter((date) => date !== dateKey)
            : [...item.completedDates, dateKey],
        };
      }),
    );
  };

  const deleteHabit = (id: string) => {
    setHabits((prev) => prev.filter((habit) => habit.id !== id));
  };

  const getCompletionCount = (habit: Habit) => habit.completedDates.length;

  const dateLabel = new Intl.DateTimeFormat("fa-IR", {
    weekday: "long",
    day: "numeric",
    month: "long",
  }).format(today);

  return (
    <div dir="rtl" className="space-y-8 pb-12 text-foreground">
      {/* Page heading */}
      <header className="flex flex-col gap-5 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <div className="mb-3 flex items-center gap-2 text-xs font-medium tracking-wide text-muted-foreground">
            <span className="h-px w-6 bg-primary" />
            فضای رشد شخصی
          </div>

          <h1 className="text-3xl font-semibold tracking-tight sm:text-4xl">
            عادت‌ها
          </h1>

          <p className="mt-3 max-w-md text-sm leading-7 text-muted-foreground">
            تغییرهای بزرگ از تکرارهای کوچک ساخته می‌شن. روتین خودت رو بساز و
            قدم‌به‌قدم پیش برو.
          </p>
        </div>

        <button
          onClick={() => setShowForm(true)}
          className="group flex items-center justify-center gap-3 self-start rounded-lg bg-primary px-5 py-3 text-sm font-medium text-primary-foreground transition hover:brightness-95 sm:self-auto"
        >
          <Plus size={17} />
          ایجاد عادت جدید
          <ArrowUpLeft
            size={15}
            className="transition-transform group-hover:-translate-x-1 group-hover:-translate-y-1"
          />
        </button>
      </header>

      {/* Overview */}
      <section className="relative overflow-hidden rounded-xl border border-border bg-card">
        <div className="absolute inset-y-0 right-0 w-1 bg-primary" />

        <div className="grid gap-7 p-5 sm:p-7 lg:grid-cols-[1fr_auto] lg:items-center">
          <div>
            <div className="flex items-center gap-2 text-xs text-muted-foreground">
              <CalendarDays size={15} />
              {dateLabel}
            </div>

            <h2 className="mt-4 text-xl font-semibold sm:text-2xl">
              {completedToday === todayHabits.length && todayHabits.length > 0
                ? "امروز رو عالی پیش بردی!"
                : "هر قدم، یک پیشرفت"}
            </h2>

            <p className="mt-2 text-sm text-muted-foreground">
              {todayHabits.length === 0
                ? "برای امروز هنوز عادتی برنامه‌ریزی نکردی."
                : remainingToday === 0
                  ? "تمام برنامه‌های امروزت رو انجام دادی."
                  : `${formatPersianNumber(remainingToday)} عادت دیگه تا تکمیل برنامه امروز باقی مونده.`}
            </p>

            <div className="mt-6 max-w-xl">
              <div className="mb-2 flex items-center justify-between text-xs">
                <span className="text-muted-foreground">پیشرفت امروز</span>
                <span className="font-semibold tabular-nums">
                  {formatPersianNumber(progress)}٪
                </span>
              </div>

              <div className="h-2 overflow-hidden rounded-full bg-muted">
                <div
                  className="h-full rounded-full bg-primary transition-all duration-700"
                  style={{ width: `${progress}%` }}
                />
              </div>
            </div>
          </div>

          <div className="flex items-center gap-5 border-t border-border pt-5 lg:border-r lg:border-t-0 lg:pr-8 lg:pt-0">
            <div>
              <p className="text-xs text-muted-foreground">انجام‌شده</p>
              <p className="mt-2 text-3xl font-semibold tabular-nums">
                {formatPersianNumber(completedToday)}
                <span className="mr-1 text-sm font-normal text-muted-foreground">
                  / {formatPersianNumber(todayHabits.length)}
                </span>
              </p>
            </div>

            <div className="h-10 w-px bg-border" />

            <div>
              <p className="text-xs text-muted-foreground">باقی‌مانده</p>
              <p className="mt-2 text-3xl font-semibold tabular-nums">
                {formatPersianNumber(remainingToday)}
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Today's habits */}
      <section>
        <div className="mb-5 flex items-end justify-between">
          <div>
            <div className="mb-2 flex items-center gap-2 text-xs text-primary">
              <span className="h-1.5 w-1.5 rounded-full bg-primary" />
              برنامه روزانه
            </div>
            <h2 className="text-lg font-semibold">امروز چه کاری داری؟</h2>
          </div>

          <span className="text-xs text-muted-foreground">
            {formatPersianNumber(todayHabits.length)} عادت
          </span>
        </div>

        {todayHabits.length > 0 ? (
          <div className="overflow-hidden rounded-xl border border-border bg-card">
            {todayHabits.map((habit, index) => {
              const completed = habit.completedDates.includes(todayKey);

              return (
                <article
                  key={habit.id}
                  className={`group flex items-center gap-4 px-4 py-4 transition sm:px-5 ${
                    index !== todayHabits.length - 1
                      ? "border-b border-border"
                      : ""
                  } ${completed ? "bg-primary/[0.035]" : "hover:bg-muted/30"}`}
                >
                  <button
                    onClick={() => toggleCompletion(habit, todayKey)}
                    aria-label={completed ? "لغو انجام عادت" : "ثبت انجام عادت"}
                    className={`flex size-9 shrink-0 items-center justify-center rounded-full border transition ${
                      completed
                        ? "border-primary bg-primary text-primary-foreground"
                        : "border-border text-muted-foreground hover:border-primary hover:text-primary"
                    }`}
                  >
                    {completed ? <Check size={16} /> : <Circle size={16} />}
                  </button>

                  <div className="min-w-0 flex-1">
                    <h3
                      className={`text-sm font-medium ${
                        completed
                          ? "text-muted-foreground line-through"
                          : "text-foreground"
                      }`}
                    >
                      {habit.title}
                    </h3>

                    {habit.description && (
                      <p className="mt-1 truncate text-xs text-muted-foreground">
                        {habit.description}
                      </p>
                    )}
                  </div>

                  <div className="flex shrink-0 items-center gap-2 text-xs text-muted-foreground">
                    <Clock3 size={14} />
                    <span dir="ltr" className="tabular-nums">
                      {habit.time}
                    </span>
                  </div>

                  <button
                    onClick={() => deleteHabit(habit.id)}
                    aria-label="حذف عادت"
                    className="rounded-md p-2 text-muted-foreground opacity-100 transition hover:bg-destructive/10 hover:text-destructive sm:opacity-0 sm:group-hover:opacity-100"
                  >
                    <Trash2 size={15} />
                  </button>
                </article>
              );
            })}
          </div>
        ) : (
          <div className="rounded-xl border border-dashed border-border px-5 py-12 text-center">
            <div className="mx-auto flex size-12 items-center justify-center rounded-full bg-muted text-muted-foreground">
              <CalendarDays size={21} />
            </div>
            <p className="mt-4 text-sm font-medium">
              امروز زمان شروع یک روتین جدیده
            </p>
            <p className="mt-2 text-xs text-muted-foreground">
              اولین عادتت رو تعریف کن تا اینجا نمایش داده بشه.
            </p>
            <button
              onClick={() => setShowForm(true)}
              className="mt-5 text-xs font-medium text-primary hover:underline"
            >
              ایجاد اولین عادت
            </button>
          </div>
        )}
      </section>

      {/* Weekly plan */}
      <section>
        <div className="mb-5 flex flex-col gap-2 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <div className="mb-2 flex items-center gap-2 text-xs text-primary">
              <CalendarDays size={14} />
              نمای هفتگی
            </div>
            <h2 className="text-lg font-semibold">روتین‌های من</h2>
            <p className="mt-2 text-xs text-muted-foreground">
              برای مشاهده وضعیت هر روز، روی تاریخ آن کلیک کن.
            </p>
          </div>

          <div className="flex items-center gap-4 text-[11px] text-muted-foreground">
            <span className="flex items-center gap-1.5">
              <span className="size-2 rounded-full bg-primary" />
              انجام‌شده
            </span>
            <span className="flex items-center gap-1.5">
              <span className="size-2 rounded-full border border-border" />
              برنامه‌ریزی‌شده
            </span>
          </div>
        </div>

        {habits.length > 0 ? (
          <div className="space-y-3">
            {habits.map((habit) => (
              <article
                key={habit.id}
                className="overflow-hidden rounded-xl border border-border bg-card"
              >
                <div className="flex items-center justify-between gap-3 border-b border-border px-4 py-4 sm:px-5">
                  <div className="min-w-0">
                    <h3 className="truncate text-sm font-medium">
                      {habit.title}
                    </h3>
                    <div className="mt-1.5 flex items-center gap-3 text-xs text-muted-foreground">
                      <span className="flex items-center gap-1.5">
                        <Clock3 size={12} />
                        <span dir="ltr">{habit.time}</span>
                      </span>
                      <span className="flex items-center gap-1.5">
                        <Flame size={12} className="text-[#C58B68]" />
                        {formatPersianNumber(getCompletionCount(habit))} انجام
                      </span>
                    </div>
                  </div>

                  <button
                    onClick={() => deleteHabit(habit.id)}
                    aria-label="حذف عادت"
                    className="rounded-md p-2 text-muted-foreground transition hover:bg-destructive/10 hover:text-destructive"
                  >
                    <Trash2 size={15} />
                  </button>
                </div>

                <div className="grid grid-cols-7 gap-1 px-2 py-4 sm:gap-2 sm:px-4">
                  {weekDates.map((date, index) => {
                    const scheduled = habit.days.includes(index);
                    const completed = habit.completedDates.includes(date.key);
                    const isFuture = date.date > today;

                    return (
                      <div
                        key={date.key}
                        className={`flex min-w-0 flex-col items-center gap-2 rounded-lg py-2 ${
                          date.isToday ? "bg-primary/[0.07]" : ""
                        }`}
                      >
                        <span
                          className={`text-[10px] sm:text-xs ${
                            date.isToday
                              ? "font-semibold text-primary"
                              : "text-muted-foreground"
                          }`}
                        >
                          {date.day.slice(0, 1)}
                        </span>

                        {scheduled ? (
                          <button
                            disabled={isFuture}
                            onClick={() => toggleCompletion(habit, date.key)}
                            aria-label={`وضعیت ${habit.title} در ${date.day}`}
                            className={`flex size-8 items-center justify-center rounded-lg border text-xs transition sm:size-9 ${
                              completed
                                ? "border-primary bg-primary text-primary-foreground"
                                : isFuture
                                  ? "border-border bg-muted/40 text-muted-foreground"
                                  : "border-border bg-background text-muted-foreground hover:border-primary hover:text-primary"
                            }`}
                          >
                            {completed ? <Check size={14} /> : date.number}
                          </button>
                        ) : (
                          <span className="flex size-8 items-center justify-center text-xs text-muted-foreground/30 sm:size-9">
                            —
                          </span>
                        )}
                      </div>
                    );
                  })}
                </div>
              </article>
            ))}
          </div>
        ) : (
          <div className="rounded-xl border border-dashed border-border p-10 text-center">
            <Sparkles size={23} className="mx-auto text-muted-foreground" />
            <p className="mt-4 text-sm font-medium">هنوز روتینی تعریف نکردی</p>
            <p className="mt-2 text-xs text-muted-foreground">
              عادت‌هایی که می‌سازی در این بخش قابل پیگیری هستن.
            </p>
          </div>
        )}
      </section>

      {/* Create habit panel */}
      {showForm && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center overflow-y-auto bg-[#171914]/65 p-4 backdrop-blur-[3px]"
          onMouseDown={(event) => {
            if (event.target === event.currentTarget) {
              setShowForm(false);
            }
          }}
        >
          <form
            onSubmit={addHabit}
            className="my-auto w-full max-w-xl overflow-hidden rounded-xl border border-[#DED9CE] bg-[#FAF8F3] text-[#292923] shadow-2xl"
          >
            <div className="flex items-start justify-between border-b border-[#E6E0D5] px-5 py-5 sm:px-7">
              <div>
                <div className="mb-2 flex items-center gap-2 text-[11px] font-medium text-[#78866F]">
                  <Sparkles size={13} />
                  روتین تازه
                </div>
                <h2 className="text-xl font-semibold">ساخت عادت جدید</h2>
                <p className="mt-2 text-xs text-[#77746B]">
                  زمان و روزهای مناسب خودت رو انتخاب کن.
                </p>
              </div>

              <button
                type="button"
                onClick={() => setShowForm(false)}
                aria-label="بستن"
                className="rounded-lg p-2 text-[#77746B] transition hover:bg-[#EEEAE1] hover:text-[#292923]"
              >
                <X size={18} />
              </button>
            </div>

            <div className="space-y-5 px-5 py-6 sm:px-7">
              <div>
                <label className="mb-2 block text-sm font-medium text-[#292923]">
                  عنوان عادت
                </label>
                <input
                  autoFocus
                  required
                  value={title}
                  onChange={(event) => setTitle(event.target.value)}
                  placeholder="مثلاً مطالعه کتاب"
                  className="w-full rounded-lg border border-[#DED9CE] bg-white px-4 py-3 text-sm text-[#292923] outline-none transition placeholder:text-[#A7A297] focus:border-[#84947B] focus:ring-2 focus:ring-[#84947B]/15"
                />
              </div>

              <div>
                <label className="mb-2 block text-sm font-medium text-[#292923]">
                  توضیحات
                  <span className="mr-1 font-normal text-[#99958A]">
                    (اختیاری)
                  </span>
                </label>
                <input
                  value={description}
                  onChange={(event) => setDescription(event.target.value)}
                  placeholder="مثلاً روزانه ۲۰ صفحه مطالعه"
                  className="w-full rounded-lg border border-[#DED9CE] bg-white px-4 py-3 text-sm text-[#292923] outline-none transition placeholder:text-[#A7A297] focus:border-[#84947B] focus:ring-2 focus:ring-[#84947B]/15"
                />
              </div>

              <div>
                <label className="mb-2 block text-sm font-medium text-[#292923]">
                  ساعت انجام
                </label>
                <div className="relative">
                  <Clock3
                    size={16}
                    className="absolute right-4 top-1/2 -translate-y-1/2 text-[#99958A]"
                  />
                  <input
                    type="time"
                    dir="ltr"
                    value={time}
                    onChange={(event) => setTime(event.target.value)}
                    className="w-full rounded-lg border border-[#DED9CE] bg-white px-4 py-3 pr-10 text-left text-sm text-[#292923] outline-none transition focus:border-[#84947B] focus:ring-2 focus:ring-[#84947B]/15"
                  />
                </div>
              </div>

              <div>
                <div className="mb-3 flex items-center justify-between">
                  <label className="text-sm font-medium text-[#292923]">
                    روزهای تکرار
                  </label>
                  <button
                    type="button"
                    onClick={() =>
                      setSelectedDays(
                        selectedDays.length === 7 ? [] : [0, 1, 2, 3, 4, 5, 6],
                      )
                    }
                    className="text-xs font-medium text-[#78866F] hover:underline"
                  >
                    {selectedDays.length === 7
                      ? "پاک کردن انتخاب"
                      : "انتخاب همه"}
                  </button>
                </div>

                <div className="grid grid-cols-7 gap-1.5 sm:gap-2">
                  {weekDays.map((day, index) => {
                    const selected = selectedDays.includes(index);

                    return (
                      <button
                        key={day}
                        type="button"
                        onClick={() => toggleDay(index)}
                        className={`flex flex-col items-center gap-2 rounded-lg border py-3 transition ${
                          selected
                            ? "border-[#84947B] bg-[#E8EDE5] text-[#425640]"
                            : "border-[#DED9CE] bg-white text-[#77746B] hover:border-[#A9B6A1]"
                        }`}
                      >
                        <span className="text-xs font-medium">
                          {day.slice(0, 1)}
                        </span>
                        {selected ? (
                          <CheckCircle2 size={15} />
                        ) : (
                          <Circle size={15} className="opacity-40" />
                        )}
                      </button>
                    );
                  })}
                </div>

                {selectedDays.length === 0 && (
                  <p className="mt-2 text-xs text-[#B45D52]">
                    حداقل یک روز رو انتخاب کن.
                  </p>
                )}
              </div>
            </div>

            <div className="flex gap-3 border-t border-[#E6E0D5] bg-[#F4F1E9] px-5 py-4 sm:px-7">
              <button
                type="submit"
                disabled={!title.trim() || selectedDays.length === 0}
                className="flex-1 rounded-lg bg-[#64775E] px-4 py-3 text-sm font-medium text-white transition hover:bg-[#53664D] disabled:cursor-not-allowed disabled:opacity-40"
              >
                ذخیره عادت
              </button>

              <button
                type="button"
                onClick={() => setShowForm(false)}
                className="rounded-lg border border-[#DAD4C8] px-5 py-3 text-sm text-[#55534D] transition hover:bg-[#EAE6DD]"
              >
                انصراف
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
}
