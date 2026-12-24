import { useEffect, useState, type FormEvent } from "react";
import { Plus, Check, Trash2, Flame, X } from "lucide-react";

type Habit = {
  id: string;
  title: string;
  description: string;
  time: string;
  days: number[];
  completedDates: string[];
};

const STORAGE_KEY = "elora-habits-v2";
const ALL_DAYS = [0, 1, 2, 3, 4, 5, 6];
const weekDays = [
  "شنبه",
  "یکشنبه",
  "دوشنبه",
  "سه‌شنبه",
  "چهارشنبه",
  "پنجشنبه",
  "جمعه",
];

const fa = (n: number) => n.toLocaleString("fa-IR");
const faTime = (t: string) => t.replace(/\d/g, (d) => fa(Number(d)));

const getDateKey = (date: Date) =>
  `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, "0")}-${String(date.getDate()).padStart(2, "0")}`;

const getPersianDay = (date: Date) => (date.getDay() + 1) % 7;

const getWeekDates = () => {
  const today = new Date();
  return ALL_DAYS.map((index) => {
    const date = new Date(today);
    date.setDate(today.getDate() - getPersianDay(today) + index);
    return {
      key: getDateKey(date),
      day: weekDays[index],
      number: new Intl.DateTimeFormat("fa-IR", { day: "numeric" }).format(date),
      isToday: index === getPersianDay(today),
      isFuture: index > getPersianDay(today),
    };
  });
};

const focusRing =
  "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-2 focus-visible:ring-offset-background";
const inputClass = `w-full rounded-xl border border-border bg-background px-4 py-3 text-sm text-foreground placeholder:text-muted-foreground ${focusRing}`;
const weekGrid = "grid grid-cols-7 gap-1.5";
const rowLayout =
  "sm:grid sm:grid-cols-[minmax(0,1fr)_19rem_2rem] sm:items-center sm:gap-4";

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
  const [selectedDays, setSelectedDays] = useState<number[]>(ALL_DAYS);

  useEffect(() => {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(habits));
  }, [habits]);

  const weekDates = getWeekDates();
  const todayIndex = getPersianDay(new Date());
  const todayKey = weekDates[todayIndex].key;
  const sorted = [...habits].sort((a, b) => a.time.localeCompare(b.time));
  const todayHabits = sorted.filter((h) => h.days.includes(todayIndex));
  const doneToday = todayHabits.filter((h) =>
    h.completedDates.includes(todayKey),
  ).length;

  const headline = !todayHabits.length
    ? "امروز برنامه‌ای نداری"
    : doneToday === todayHabits.length
      ? "همه‌ی کارهای امروز انجام شد"
      : `${fa(todayHabits.length - doneToday)} عادت تا پایان امروز مونده`;

  const canSave = title.trim() !== "" && selectedDays.length > 0;

  const addHabit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (!canSave) return;
    setHabits((prev) => [
      ...prev,
      {
        id: crypto.randomUUID(),
        title: title.trim(),
        description: description.trim(),
        time,
        days: selectedDays,
        completedDates: [],
      },
    ]);
    setTitle("");
    setDescription("");
    setTime("18:00");
    setSelectedDays(ALL_DAYS);
    setShowForm(false);
  };

  const toggleDay = (day: number) =>
    setSelectedDays((prev) =>
      prev.includes(day)
        ? prev.filter((d) => d !== day)
        : [...prev, day].sort(),
    );

  const toggleCompletion = (id: string, key: string) =>
    setHabits((prev) =>
      prev.map((h) =>
        h.id !== id
          ? h
          : {
              ...h,
              completedDates: h.completedDates.includes(key)
                ? h.completedDates.filter((d) => d !== key)
                : [...h.completedDates, key],
            },
      ),
    );

  const deleteHabit = (id: string) =>
    setHabits((prev) => prev.filter((h) => h.id !== id));

  return (
    <div className="mx-auto max-w-3xl space-y-10 pb-12" dir="rtl">
      <header className="flex items-center justify-between gap-4">
        <h1 className="text-3xl font-bold text-foreground">عادت‌ها</h1>
        <button
          onClick={() => setShowForm(true)}
          className={`flex items-center gap-2 rounded-full bg-primary px-5 py-2.5 text-sm font-medium text-primary-foreground transition hover:opacity-90 ${focusRing}`}
        >
          <Plus size={17} />
          عادت جدید
        </button>
      </header>

      {/* Week overview: each column fills with that day's progress */}
      <section className="rounded-3xl bg-primary/10 p-5 sm:p-7">
        <h2 className="text-xl font-bold text-foreground sm:text-2xl">
          {headline}
        </h2>
        {todayHabits.length > 0 && (
          <p className="mt-2 text-sm text-muted-foreground">
            {fa(doneToday)} از {fa(todayHabits.length)} انجام شده
          </p>
        )}

        <div className={`${weekGrid} mt-6 sm:gap-3`}>
          {weekDates.map((date, index) => {
            const planned = habits.filter((h) => h.days.includes(index));
            const done = planned.filter((h) =>
              h.completedDates.includes(date.key),
            ).length;
            const percent = planned.length ? (done / planned.length) * 100 : 0;

            return (
              <div key={date.key} className="flex flex-col items-center gap-2">
                <div
                  role="img"
                  aria-label={`${date.day}: ${fa(done)} از ${fa(planned.length)}`}
                  className={`flex h-24 w-full max-w-12 items-end overflow-hidden rounded-full bg-background ${
                    date.isToday ? "ring-2 ring-primary" : ""
                  }`}
                >
                  <div
                    className="w-full bg-primary transition-all duration-500 motion-reduce:transition-none"
                    style={{ height: `${percent}%` }}
                  />
                </div>
                <span
                  className={`text-xs ${date.isToday ? "font-bold text-primary" : "text-muted-foreground"}`}
                >
                  {date.day.slice(0, 1)}
                </span>
              </div>
            );
          })}
        </div>
      </section>

      {todayHabits.length > 0 && (
        <section>
          <h2 className="mb-3 text-lg font-bold text-foreground">امروز</h2>
          <ul className="divide-y divide-border overflow-hidden rounded-2xl border border-border bg-card">
            {todayHabits.map((habit) => {
              const done = habit.completedDates.includes(todayKey);
              return (
                <li key={habit.id}>
                  <button
                    onClick={() => toggleCompletion(habit.id, todayKey)}
                    aria-pressed={done}
                    className="flex w-full items-center gap-4 p-4 text-right transition hover:bg-muted/50 focus-visible:bg-muted focus-visible:outline-none"
                  >
                    <span
                      className={`flex size-7 shrink-0 items-center justify-center rounded-full border-2 ${
                        done
                          ? "border-primary bg-primary text-primary-foreground"
                          : "border-muted-foreground/40"
                      }`}
                    >
                      {done && <Check size={15} strokeWidth={3} />}
                    </span>
                    <span className="min-w-0 flex-1">
                      <span
                        className={`block truncate font-medium ${done ? "text-muted-foreground line-through" : "text-foreground"}`}
                      >
                        {habit.title}
                      </span>
                      {habit.description && (
                        <span className="mt-0.5 block truncate text-xs text-muted-foreground">
                          {habit.description}
                        </span>
                      )}
                    </span>
                    <span className="text-sm tabular-nums text-muted-foreground">
                      {faTime(habit.time)}
                    </span>
                  </button>
                </li>
              );
            })}
          </ul>
        </section>
      )}

      <section>
        <h2 className="mb-3 text-lg font-bold text-foreground">برنامه هفتگی</h2>

        {habits.length === 0 ? (
          <div className="rounded-2xl border border-dashed border-border p-10 text-center">
            <p className="text-sm text-muted-foreground">
              هنوز عادتی نساختی. با یک کار کوچک شروع کن.
            </p>
            <button
              onClick={() => setShowForm(true)}
              className={`mt-4 rounded-full border border-primary px-5 py-2 text-sm font-medium text-primary hover:bg-primary/10 ${focusRing}`}
            >
              ساخت اولین عادت
            </button>
          </div>
        ) : (
          <div className="divide-y divide-border rounded-2xl border border-border bg-card px-4">
            <div className={`hidden py-3 ${rowLayout}`}>
              <span />
              <div
                className={`${weekGrid} text-center text-xs text-muted-foreground`}
              >
                {weekDates.map((date) => (
                  <span
                    key={date.key}
                    className={date.isToday ? "font-bold text-primary" : ""}
                  >
                    {date.day.slice(0, 1)}
                  </span>
                ))}
              </div>
              <span />
            </div>

            {sorted.map((habit) => (
              <div
                key={habit.id}
                className={`grid grid-cols-[minmax(0,1fr)_auto] gap-3 py-4 ${rowLayout}`}
              >
                <div className="min-w-0">
                  <h3 className="truncate text-sm font-medium text-foreground">
                    {habit.title}
                  </h3>
                  <p className="mt-1 flex items-center gap-1 text-xs text-muted-foreground">
                    {faTime(habit.time)}
                    <Flame size={13} className="mr-2 text-primary" />
                    {fa(habit.completedDates.length)} بار
                  </p>
                </div>

                <div
                  className={`${weekGrid} order-last col-span-2 sm:order-none sm:col-span-1`}
                >
                  {weekDates.map((date, index) => {
                    if (!habit.days.includes(index)) {
                      return (
                        <span
                          key={date.key}
                          className="flex h-9 items-center justify-center"
                        >
                          <span className="size-1 rounded-full bg-muted-foreground/30" />
                        </span>
                      );
                    }
                    const done = habit.completedDates.includes(date.key);
                    return (
                      <button
                        key={date.key}
                        disabled={date.isFuture}
                        onClick={() => toggleCompletion(habit.id, date.key)}
                        aria-pressed={done}
                        aria-label={`${habit.title}، ${date.day}`}
                        className={`mx-auto flex size-9 items-center justify-center rounded-full text-xs transition ${focusRing} ${
                          done
                            ? "bg-primary text-primary-foreground"
                            : date.isFuture
                              ? "border border-dashed border-border text-muted-foreground/60"
                              : "bg-muted text-foreground hover:ring-2 hover:ring-primary/50"
                        }`}
                      >
                        {done ? (
                          <Check size={15} strokeWidth={3} />
                        ) : (
                          date.number
                        )}
                      </button>
                    );
                  })}
                </div>

                <button
                  onClick={() => deleteHabit(habit.id)}
                  aria-label={`حذف ${habit.title}`}
                  className={`rounded-full p-2 text-muted-foreground hover:bg-muted hover:text-destructive ${focusRing}`}
                >
                  <Trash2 size={16} />
                </button>
              </div>
            ))}
          </div>
        )}
      </section>

      {showForm && (
        <div
          className="fixed inset-0 z-50 flex items-end justify-center bg-black/60 backdrop-blur-sm sm:items-center sm:p-4"
          onMouseDown={(e) =>
            e.target === e.currentTarget && setShowForm(false)
          }
          onKeyDown={(e) => e.key === "Escape" && setShowForm(false)}
        >
          <form
            onSubmit={addHabit}
            role="dialog"
            aria-modal="true"
            aria-labelledby="habit-form-title"
            className="max-h-[92dvh] w-full max-w-lg space-y-5 overflow-y-auto rounded-t-3xl border border-border bg-card p-6 shadow-2xl sm:rounded-3xl"
          >
            <div className="flex items-center justify-between">
              <h2
                id="habit-form-title"
                className="text-lg font-bold text-foreground"
              >
                عادت جدید
              </h2>
              <button
                type="button"
                onClick={() => setShowForm(false)}
                aria-label="بستن"
                className={`rounded-full p-2 text-muted-foreground hover:bg-muted ${focusRing}`}
              >
                <X size={18} />
              </button>
            </div>

            <label className="block space-y-2 text-sm font-medium text-foreground">
              <span>عنوان</span>
              <input
                autoFocus
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder="مثلاً باشگاه رفتن"
                className={inputClass}
              />
            </label>

            <label className="block space-y-2 text-sm font-medium text-foreground">
              <span>توضیحات (اختیاری)</span>
              <input
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                placeholder="مثلاً یک ساعت تمرین بدنسازی"
                className={inputClass}
              />
            </label>

            <label className="block space-y-2 text-sm font-medium text-foreground">
              <span>ساعت</span>
              <input
                type="time"
                dir="ltr"
                value={time}
                onChange={(e) => setTime(e.target.value)}
                className={inputClass}
              />
            </label>

            <fieldset>
              <legend className="mb-3 text-sm font-medium text-foreground">
                روزها
              </legend>
              <div className={weekGrid}>
                {weekDays.map((day, index) => {
                  const selected = selectedDays.includes(index);
                  return (
                    <button
                      key={day}
                      type="button"
                      onClick={() => toggleDay(index)}
                      aria-label={day}
                      aria-pressed={selected}
                      className={`mx-auto size-10 rounded-full text-sm transition ${focusRing} ${
                        selected
                          ? "bg-primary font-bold text-primary-foreground"
                          : "bg-muted text-muted-foreground"
                      }`}
                    >
                      {day.slice(0, 1)}
                    </button>
                  );
                })}
              </div>
              <button
                type="button"
                onClick={() =>
                  setSelectedDays(selectedDays.length === 7 ? [] : ALL_DAYS)
                }
                className="mt-3 text-xs text-primary hover:underline"
              >
                {selectedDays.length === 7
                  ? "پاک کردن انتخاب"
                  : "انتخاب همه روزها"}
              </button>
              {selectedDays.length === 0 && (
                <p className="mt-2 text-xs text-destructive">
                  حداقل یک روز رو انتخاب کن.
                </p>
              )}
            </fieldset>

            <button
              type="submit"
              disabled={!canSave}
              className={`w-full rounded-full bg-primary py-3 text-sm font-bold text-primary-foreground hover:opacity-90 disabled:cursor-not-allowed disabled:opacity-40 ${focusRing}`}
            >
              ذخیره عادت
            </button>
          </form>
        </div>
      )}
    </div>
  );
}
