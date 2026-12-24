import { useMemo, useState } from "react";
import { ChevronLeft, ChevronRight, CalendarDays, Plus } from "lucide-react";

const weekDays = [
  "شنبه",
  "یکشنبه",
  "دوشنبه",
  "سه‌شنبه",
  "چهارشنبه",
  "پنجشنبه",
  "جمعه",
];

const persianMonths = [
  "فروردین",
  "اردیبهشت",
  "خرداد",
  "تیر",
  "مرداد",
  "شهریور",
  "مهر",
  "آبان",
  "آذر",
  "دی",
  "بهمن",
  "اسفند",
];

type CalendarDay = {
  day: number;
  currentMonth: boolean;
};

function getPersianDate(date: Date) {
  return new Intl.DateTimeFormat("en-US-u-ca-persian-nu-latn", {
    year: "numeric",
    month: "numeric",
    day: "numeric",
  }).formatToParts(date);
}

function getMonthData(offset: number) {
  const today = new Date();
  const todayParts = getPersianDate(today);

  const currentYear = Number(todayParts.find((p) => p.type === "year")?.value);
  const currentMonth = Number(
    todayParts.find((p) => p.type === "month")?.value,
  );

  const totalMonths = currentYear * 12 + currentMonth - 1 + offset;
  const targetYear = Math.floor(totalMonths / 12);
  const targetMonth = (totalMonths % 12) + 1;

  const approximateDate = new Date(today);
  approximateDate.setDate(today.getDate() + offset * 30.44);

  let firstDay: Date | null = null;

  for (let i = -20; i <= 20; i++) {
    const candidate = new Date(approximateDate);
    candidate.setDate(approximateDate.getDate() + i);

    const parts = getPersianDate(candidate);
    const year = Number(parts.find((p) => p.type === "year")?.value);
    const month = Number(parts.find((p) => p.type === "month")?.value);
    const day = Number(parts.find((p) => p.type === "day")?.value);

    if (year === targetYear && month === targetMonth && day === 1) {
      firstDay = candidate;
      break;
    }
  }

  if (!firstDay) {
    return { year: targetYear, month: targetMonth, dates: [] };
  }

  const dates: CalendarDay[] = [];
  const weekday = (firstDay.getDay() + 1) % 7;

  for (let i = 0; i < weekday; i++) {
    dates.push({ day: 0, currentMonth: false });
  }

  const cursor = new Date(firstDay);

  while (true) {
    const parts = getPersianDate(cursor);
    const year = Number(parts.find((p) => p.type === "year")?.value);
    const month = Number(parts.find((p) => p.type === "month")?.value);
    const day = Number(parts.find((p) => p.type === "day")?.value);

    if (year !== targetYear || month !== targetMonth) break;

    dates.push({ day, currentMonth: true });
    cursor.setDate(cursor.getDate() + 1);
  }

  return {
    year: targetYear,
    month: targetMonth,
    dates,
  };
}

export default function Calendar() {
  const [monthOffset, setMonthOffset] = useState(0);
  const [selectedDay, setSelectedDay] = useState<number | null>(null);

  const monthData = useMemo(() => getMonthData(monthOffset), [monthOffset]);

  const todayParts = getPersianDate(new Date());
  const today = Number(todayParts.find((p) => p.type === "day")?.value);

  const isCurrentMonth = monthOffset === 0;

  return (
    <div className="space-y-8 pb-10 mb-14" dir="rtl">
      <div className="flex flex-col gap-5 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <div className="mb-3 flex items-center gap-2 text-sm text-muted-foreground">
            <CalendarDays size={16} />
            <span>برنامه‌ریزی زمان</span>
          </div>
          <h1 className="text-3xl font-semibold tracking-tight text-foreground">
            تقویم
          </h1>
          <p className="mt-2 text-sm text-muted-foreground">
            نمایی از روزها و برنامه‌های پیش رو
          </p>
        </div>

        <button
          className="flex items-center gap-2 rounded-lg bg-primary px-4 py-2.5 text-sm font-medium text-primary-foreground transition hover:opacity-90"
          onClick={() => setSelectedDay(today)}
        >
          <Plus size={17} />
          برنامه جدید
        </button>
      </div>

      <section className="rounded-lg border border-border bg-card p-5 sm:p-6">
        <div className="mb-7 flex items-center justify-between">
          <div>
            <h2 className="text-xl font-semibold text-foreground">
              {persianMonths[monthData.month - 1]} {monthData.year}
            </h2>
            <p className="mt-1 text-xs text-muted-foreground">تقویم ماهانه</p>
          </div>

          <div className="flex items-center gap-2">
            <button
              onClick={() => setMonthOffset((v) => v - 1)}
              className="rounded-lg border border-border p-2 text-muted-foreground transition hover:bg-muted"
              aria-label="ماه قبل"
            >
              <ChevronRight size={18} />
            </button>
            <button
              onClick={() => {
                setMonthOffset(0);
                setSelectedDay(null);
              }}
              className="rounded-lg border border-border px-3 py-2 text-xs text-foreground transition hover:bg-muted"
            >
              امروز
            </button>
            <button
              onClick={() => setMonthOffset((v) => v + 1)}
              className="rounded-lg border border-border p-2 text-muted-foreground transition hover:bg-muted"
              aria-label="ماه بعد"
            >
              <ChevronLeft size={18} />
            </button>
          </div>
        </div>

        <div className="grid grid-cols-7 gap-1 border-b border-border pb-3 sm:gap-2">
          {weekDays.map((day) => (
            <div
              key={day}
              className="flex min-w-0 items-center justify-center py-2 text-center text-[10px] font-medium text-muted-foreground sm:text-xs"
            >
              <span className="hidden sm:inline">{day}</span>
              <span className="sm:hidden">{day.slice(0, 1)}</span>
            </div>
          ))}
        </div>

        <div className="mt-2 grid grid-cols-7">
          {monthData.dates.map((date, index) => {
            const isToday =
              isCurrentMonth && date.currentMonth && date.day === today;

            const isSelected = date.currentMonth && selectedDay === date.day;

            return (
              <button
                key={index}
                disabled={!date.currentMonth}
                onClick={() => setSelectedDay(date.day)}
                className={`relative flex min-h-16 flex-col items-center justify-center border-b border-border/60 py-3 transition sm:min-h-24
                  ${!date.currentMonth ? "opacity-0" : "hover:bg-muted/60"}
                  ${isSelected ? "bg-primary/10" : ""}
                `}
              >
                <span
                  className={`flex size-9 items-center justify-center rounded-lg text-sm
                    ${isToday ? "bg-primary text-primary-foreground font-semibold" : ""}
                    ${isSelected && !isToday ? "bg-secondary text-foreground" : ""}
                    ${!isToday && !isSelected ? "text-foreground" : ""}
                  `}
                >
                  {date.day || ""}
                </span>

                {isToday && (
                  <span className="mt-1 text-[10px] text-primary">امروز</span>
                )}
              </button>
            );
          })}
        </div>
      </section>

      <section className="rounded-lg border border-border bg-card p-5">
        <h3 className="font-semibold text-foreground">
          {selectedDay
            ? `برنامه‌های روز ${selectedDay} ${persianMonths[monthData.month - 1]}`
            : "برنامه روزانه"}
        </h3>
        <p className="mt-2 text-sm text-muted-foreground">
          هنوز برنامه‌ای برای این روز ثبت نشده است.
        </p>
      </section>
    </div>
  );
}
