import { useMemo, useState } from "react";
import {
  Activity,
  CheckCircle2,
  Circle,
  Target,
  TrendingUp,
  CalendarDays,
  Flame,
  Sparkles,
  ChevronRight,
  ChevronLeft,
  Clock3,
} from "lucide-react";

type Task = {
  id: string;
  title: string;
  dueDate: string;
  completed: boolean;
  createdAt: string;
};

type Habit = {
  id: string;
  title: string;
  time: string;
  days: number[];
  completedDates: string[];
};

type DayStat = {
  key: string;
  label: string;
  tasksDone: number;
  tasksTotal: number;
  habitsDone: number;
  habitsTotal: number;
};

const TASKS_KEY = "elora-tasks";
const HABITS_KEY = "elora-habits-v2";

const fa = (value: number) => value.toLocaleString("fa-IR");

const getDateKey = (date: Date) => {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
};

const getPersianDay = (date: Date) => (date.getDay() + 1) % 7;

const getSavedData = <T,>(key: string): T[] => {
  try {
    const saved = localStorage.getItem(key);
    return saved ? JSON.parse(saved) : [];
  } catch {
    return [];
  }
};

const getWeek = (offset: number): Date[] => {
  const today = new Date();
  const currentDay = getPersianDay(today);

  return Array.from({ length: 7 }, (_, index) => {
    const date = new Date(today);
    date.setDate(today.getDate() - currentDay + index + offset * 7);
    return date;
  });
};

const weekdayNames = [
  "شنبه",
  "یکشنبه",
  "دوشنبه",
  "سه‌شنبه",
  "چهارشنبه",
  "پنجشنبه",
  "جمعه",
];

const formatPersianDate = (date: Date) =>
  new Intl.DateTimeFormat("fa-IR", {
    day: "numeric",
    month: "long",
  }).format(date);

const getPercentage = (done: number, total: number) =>
  total > 0 ? Math.round((done / total) * 100) : 0;

export default function Insights() {
  const [weekOffset, setWeekOffset] = useState(0);

  const tasks = useMemo(() => getSavedData<Task>(TASKS_KEY), []);

  const habits = useMemo(() => getSavedData<Habit>(HABITS_KEY), []);

  const today = new Date();
  const todayKey = getDateKey(today);
  const todayIndex = getPersianDay(today);

  const todayTasks = tasks.filter((task) => task.dueDate === todayKey);

  const completedTodayTasks = todayTasks.filter((task) => task.completed);

  const todayHabits = habits.filter((habit) => habit.days.includes(todayIndex));

  const completedTodayHabits = todayHabits.filter((habit) =>
    habit.completedDates.includes(todayKey),
  );

  const taskProgress = getPercentage(
    completedTodayTasks.length,
    todayTasks.length,
  );

  const habitProgress = getPercentage(
    completedTodayHabits.length,
    todayHabits.length,
  );

  const todayProgress = getPercentage(
    completedTodayTasks.length + completedTodayHabits.length,
    todayTasks.length + todayHabits.length,
  );

  const week = getWeek(weekOffset);

  const weeklyStats: DayStat[] = week.map((date, index) => {
    const key = getDateKey(date);

    const dayTasks = tasks.filter((task) => task.dueDate === key);

    const dayHabits = habits.filter((habit) => habit.days.includes(index));

    return {
      key,
      label: weekdayNames[index],
      tasksDone: dayTasks.filter((task) => task.completed).length,
      tasksTotal: dayTasks.length,
      habitsDone: dayHabits.filter((habit) =>
        habit.completedDates.includes(key),
      ).length,
      habitsTotal: dayHabits.length,
    };
  });

  const weeklyTotals = weeklyStats.reduce(
    (total, day) => ({
      tasksDone: total.tasksDone + day.tasksDone,
      tasksTotal: total.tasksTotal + day.tasksTotal,
      habitsDone: total.habitsDone + day.habitsDone,
      habitsTotal: total.habitsTotal + day.habitsTotal,
    }),
    { tasksDone: 0, tasksTotal: 0, habitsDone: 0, habitsTotal: 0 },
  );

  const weeklyProgress = getPercentage(
    weeklyTotals.tasksDone + weeklyTotals.habitsDone,
    weeklyTotals.tasksTotal + weeklyTotals.habitsTotal,
  );

  const maxDaily = Math.max(
    1,
    ...weeklyStats.map((day) => day.tasksTotal + day.habitsTotal),
  );

  const bestDay = weeklyStats.reduce<DayStat | null>((best, day) => {
    const total = day.tasksDone + day.habitsDone;
    const bestTotal = best ? best.tasksDone + best.habitsDone : -1;

    return total > bestTotal ? day : best;
  }, null);

  const completedAllTime = tasks.filter((task) => task.completed).length;

  const habitCompletions = habits.reduce(
    (total, habit) => total + habit.completedDates.length,
    0,
  );

  const hasTodayData = todayTasks.length + todayHabits.length > 0;

  return (
    <div className="mx-auto max-w-[1400px] space-y-8 pb-12" dir="rtl">
      {/* Header */}
      <header className="flex flex-col justify-between gap-5 border-b border-border pb-7 sm:flex-row sm:items-end">
        <div>
          <p className="mb-3 text-[10px] tracking-widest text-muted">
            YOUR PROGRESS
          </p>
          <h1 className="text-3xl font-medium tracking-tight md:text-4xl">
            عملکرد <span className="text-primary">روزانه</span>
          </h1>
          <p className="mt-3 text-xs leading-7 text-muted">
            نگاهی به مسیرت بنداز و پیشرفت قدم‌به‌قدمت رو ببین.
          </p>
        </div>

        <div className="flex items-center gap-2 text-xs text-muted">
          <CalendarDays size={15} />
          {formatPersianDate(today)}
        </div>
      </header>

      {/* Today overview */}
      <section className="grid gap-5 lg:grid-cols-[1.2fr_0.8fr]">
        <div className="relative overflow-hidden rounded-xl border border-border bg-surface p-6 sm:p-8">
          <div className="relative z-10">
            <div className="flex items-center gap-2 text-xs text-muted">
              <Sparkles size={16} className="text-primary" />
              پیشرفت امروز
            </div>

            <div className="mt-7 flex flex-wrap items-end gap-3">
              <span className="text-6xl font-medium tracking-tight text-foreground tabular-nums">
                {fa(todayProgress)}
              </span>
              <span className="mb-2 text-2xl text-primary">٪</span>
              <span className="mb-2 text-xs text-muted">از برنامه امروز</span>
            </div>

            <div className="mt-7 h-2 overflow-hidden rounded-full bg-background">
              <div
                className="h-full rounded-full bg-primary transition-all duration-700"
                style={{ width: `${todayProgress}%` }}
              />
            </div>

            <p className="mt-4 text-xs leading-6 text-muted">
              {!hasTodayData
                ? "برای امروز هنوز وظیفه یا عادت برنامه‌ریزی نشده."
                : todayProgress === 100
                  ? "عالیه! تمام برنامه امروزت رو به پایان رسوندی."
                  : `${fa(todayTasks.length - completedTodayTasks.length + todayHabits.length - completedTodayHabits.length)} مورد باقی مونده تا تکمیل برنامه امروز.`}
            </p>
          </div>

          <div className="pointer-events-none absolute -left-12 -top-16 size-56 rounded-full border border-primary/10" />
          <div className="pointer-events-none absolute -left-5 -top-9 size-40 rounded-full border border-primary/10" />
        </div>

        <div className="grid grid-cols-2 gap-3">
          <div className="flex flex-col justify-between rounded-xl border border-border bg-card p-5">
            <div className="flex items-center justify-between">
              <span className="text-xs text-muted">وظایف امروز</span>
              <CheckCircle2 size={17} className="text-primary" />
            </div>
            <div>
              <p className="text-3xl font-medium tabular-nums">
                {fa(completedTodayTasks.length)}
                <span className="text-base text-muted">
                  {" / "}
                  {fa(todayTasks.length)}
                </span>
              </p>
              <p className="mt-2 text-[10px] text-muted">
                {fa(taskProgress)}٪ تکمیل‌شده
              </p>
            </div>
          </div>

          <div className="flex flex-col justify-between rounded-xl border border-border bg-card p-5">
            <div className="flex items-center justify-between">
              <span className="text-xs text-muted">عادت‌های امروز</span>
              <Flame size={17} className="text-primary" />
            </div>
            <div>
              <p className="text-3xl font-medium tabular-nums">
                {fa(completedTodayHabits.length)}
                <span className="text-base text-muted">
                  {" / "}
                  {fa(todayHabits.length)}
                </span>
              </p>
              <p className="mt-2 text-[10px] text-muted">
                {fa(habitProgress)}٪ تکمیل‌شده
              </p>
            </div>
          </div>

          <div className="col-span-2 flex items-center justify-between rounded-xl border border-border bg-card p-5">
            <div>
              <p className="text-xs text-muted">مجموع تکمیل وظایف</p>
              <p className="mt-2 text-2xl font-medium tabular-nums">
                {fa(completedAllTime)}
              </p>
            </div>
            <div className="flex size-11 items-center justify-center rounded-lg bg-primary/10 text-primary">
              <Target size={21} />
            </div>
          </div>
        </div>
      </section>

      {/* Weekly chart */}
      <section className="rounded-xl border border-border bg-card p-5 sm:p-7">
        <div className="mb-7 flex flex-wrap items-center justify-between gap-4">
          <div>
            <p className="text-[10px] tracking-widest text-muted">
              WEEKLY OVERVIEW
            </p>
            <h2 className="mt-2 text-lg font-medium">روند هفتگی</h2>
          </div>

          <div className="flex items-center gap-2">
            <button
              onClick={() => setWeekOffset((value) => value - 1)}
              aria-label="هفته قبل"
              className="rounded-lg border border-border p-2 text-muted transition hover:bg-muted hover:text-foreground"
            >
              <ChevronRight size={17} />
            </button>
            <span className="min-w-20 text-center text-xs text-muted">
              {weekOffset === 0
                ? "این هفته"
                : weekOffset < 0
                  ? `${fa(Math.abs(weekOffset))} هفته قبل`
                  : `${fa(weekOffset)} هفته بعد`}
            </span>
            <button
              onClick={() => setWeekOffset((value) => Math.min(0, value + 1))}
              disabled={weekOffset === 0}
              aria-label="هفته بعد"
              className="rounded-lg border border-border p-2 text-muted transition hover:bg-muted hover:text-foreground disabled:cursor-not-allowed disabled:opacity-30"
            >
              <ChevronLeft size={17} />
            </button>
          </div>
        </div>

        <div className="flex h-52 items-end justify-between gap-2 sm:gap-5">
          {weeklyStats.map((day) => {
            const total = day.tasksTotal + day.habitsTotal;
            const done = day.tasksDone + day.habitsDone;
            const percent = getPercentage(done, total);
            const height = total ? Math.max(5, (total / maxDaily) * 100) : 3;

            return (
              <div
                key={day.key}
                className="flex h-full flex-1 flex-col items-center justify-end gap-3"
              >
                <span className="text-[10px] tabular-nums text-muted">
                  {fa(done)}
                </span>

                <div className="flex h-36 w-full max-w-10 items-end overflow-hidden rounded-md bg-muted/60">
                  <div
                    className="flex w-full flex-col justify-end overflow-hidden rounded-md bg-primary/15"
                    style={{ height: `${height}%` }}
                  >
                    <div
                      className="w-full rounded-md bg-primary transition-all duration-500"
                      style={{ height: `${percent}%` }}
                    />
                  </div>
                </div>

                <span
                  className={`text-[10px] ${
                    day.key === todayKey
                      ? "font-bold text-primary"
                      : "text-muted"
                  }`}
                >
                  {day.label.slice(0, 1)}
                </span>
              </div>
            );
          })}
        </div>

        <div className="mt-6 flex flex-wrap items-center justify-between gap-3 border-t border-border pt-5">
          <div className="flex items-center gap-2 text-xs text-muted">
            <span className="size-2 rounded-full bg-primary" />
            موارد تکمیل‌شده
          </div>
          <p className="text-xs text-muted">
            {fa(weeklyTotals.tasksDone + weeklyTotals.habitsDone)} از{" "}
            {fa(weeklyTotals.tasksTotal + weeklyTotals.habitsTotal)} مورد
          </p>
        </div>
      </section>

      {/* Weekly summary */}
      <section className="grid gap-5 lg:grid-cols-2">
        <div className="rounded-xl border border-border bg-card p-5 sm:p-6">
          <div className="flex items-center gap-2">
            <TrendingUp size={18} className="text-primary" />
            <h2 className="text-sm font-medium">خلاصه این هفته</h2>
          </div>

          <div className="mt-6">
            <div className="mb-2 flex items-center justify-between text-xs">
              <span className="text-muted">درصد تکمیل برنامه</span>
              <span className="font-semibold text-primary">
                {fa(weeklyProgress)}٪
              </span>
            </div>
            <div className="h-2 overflow-hidden rounded-full bg-muted">
              <div
                className="h-full rounded-full bg-primary transition-all"
                style={{ width: `${weeklyProgress}%` }}
              />
            </div>
          </div>

          <div className="mt-6 grid grid-cols-2 gap-4">
            <div>
              <p className="text-xs text-muted">وظایف انجام‌شده</p>
              <p className="mt-2 text-2xl font-medium tabular-nums">
                {fa(weeklyTotals.tasksDone)}
              </p>
            </div>
            <div>
              <p className="text-xs text-muted">عادت‌های انجام‌شده</p>
              <p className="mt-2 text-2xl font-medium tabular-nums">
                {fa(weeklyTotals.habitsDone)}
              </p>
            </div>
          </div>
        </div>

        <div className="rounded-xl border border-border bg-card p-5 sm:p-6">
          <div className="flex items-center gap-2">
            <Activity size={18} className="text-primary" />
            <h2 className="text-sm font-medium">بهترین روز هفته</h2>
          </div>

          {bestDay && bestDay.tasksDone + bestDay.habitsDone > 0 ? (
            <div className="mt-6">
              <p className="text-2xl font-medium">{bestDay.label}</p>
              <p className="mt-2 text-xs text-muted">
                {fa(bestDay.tasksDone + bestDay.habitsDone)} مورد تکمیل‌شده
              </p>
            </div>
          ) : (
            <p className="mt-6 text-sm text-muted">
              هنوز داده‌ای برای مقایسه روزهای هفته وجود نداره.
            </p>
          )}

          <div className="mt-5 flex items-center gap-2 text-xs text-muted">
            <Clock3 size={14} />
            مجموع ثبت تکمیل عادت‌ها: {fa(habitCompletions)}
          </div>
        </div>
      </section>

      {/* Daily details */}
      <section>
        <div className="mb-5">
          <p className="text-[10px] tracking-widest text-muted">
            DAILY BREAKDOWN
          </p>
          <h2 className="mt-2 text-lg font-medium">جزئیات روزهای هفته</h2>
        </div>

        <div className="overflow-hidden rounded-xl border border-border bg-card">
          {weeklyStats.map((day) => {
            const total = day.tasksTotal + day.habitsTotal;
            const done = day.tasksDone + day.habitsDone;
            const percent = getPercentage(done, total);

            return (
              <div
                key={day.key}
                className="flex flex-wrap items-center gap-4 border-b border-border px-4 py-4 last:border-b-0 sm:px-5"
              >
                <div className="min-w-20">
                  <p className="text-sm font-medium">{day.label}</p>
                  <p className="mt-1 text-[10px] text-muted">
                    {formatPersianDate(new Date(`${day.key}T12:00:00`))}
                  </p>
                </div>

                <div className="min-w-0 flex-1">
                  <div className="mb-2 flex justify-between text-[10px] text-muted">
                    <span>
                      {fa(done)} از {fa(total)} مورد
                    </span>
                    <span>{fa(percent)}٪</span>
                  </div>
                  <div className="h-1.5 overflow-hidden rounded-full bg-muted">
                    <div
                      className="h-full rounded-full bg-primary transition-all"
                      style={{ width: `${percent}%` }}
                    />
                  </div>
                </div>

                <div className="flex items-center gap-1.5 text-xs text-muted">
                  {done === total && total > 0 ? (
                    <CheckCircle2 size={15} className="text-primary" />
                  ) : (
                    <Circle size={15} />
                  )}
                  {fa(done)}
                </div>
              </div>
            );
          })}
        </div>
      </section>
    </div>
  );
}
