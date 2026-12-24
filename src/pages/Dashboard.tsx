import {
  Sparkles,
  ArrowLeft,
  Clock3,
  CheckCircle2,
  Circle,
  CalendarDays,
  Plus,
  ArrowUpLeft,
} from "lucide-react";

const todayTasks = [
  { title: "برنامه‌ریزی برای هفته آینده", time: "۰۹:۰۰", done: false },
  { title: "مطالعه و یادگیری", time: "۱۱:۳۰", done: false },
  { title: "مرور کارهای انجام‌شده", time: "۱۶:۰۰", done: true },
];

export default function Dashboard() {
  const today = new Intl.DateTimeFormat("fa-IR", {
    weekday: "long",
    day: "numeric",
    month: "long",
  }).format(new Date());

  return (
    <div className="mx-auto max-w-[1400px] space-y-10 mb-14">
      {/* Welcome */}
      <section className="relative overflow-hidden border-b border-border pb-9 pt-3">
        <div className="relative z-10 max-w-2xl">
          <div className="mb-6 flex items-center gap-3">
            <span className="h-px w-8 bg-primary" />
            <p className="text-[11px] tracking-widest text-muted">{today}</p>
          </div>

          <h1 className="text-4xl font-medium leading-[1.6] tracking-tight md:text-5xl">
            روزت رو با <span className="text-primary">آرامش</span>
            <br />
            شروع کن.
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
              <span className="text-3xl font-medium">۱</span>
              <span className="text-sm text-muted">از ۳ وظیفه</span>
            </div>
          </div>

          <div className="sm:border-l sm:border-border sm:pl-6">
            <p className="text-xs text-muted">زمان برنامه‌ریزی‌شده</p>
            <div className="mt-3 flex items-baseline gap-2">
              <span className="text-3xl font-medium">۴</span>
              <span className="text-sm text-muted">ساعت</span>
            </div>
          </div>

          <div>
            <div className="flex items-center justify-between">
              <p className="text-xs text-muted">پیشرفت روزانه</p>
              <span className="text-sm font-medium text-primary">۳۳٪</span>
            </div>

            <div className="mt-5 h-1.5 overflow-hidden bg-background">
              <div className="h-full w-1/3 bg-primary rounded-lg" />
            </div>
            <p className="mt-2 text-[10px] text-muted">
              قدم‌های کوچیکت رو ادامه بده.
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

            <button className="flex items-center gap-2 text-xs text-primary transition-opacity hover:opacity-70">
              <Plus size={15} />
              افزودن وظیفه
            </button>
          </div>

          <div className="divide-y divide-border border-y border-border">
            {todayTasks.map((task, index) => (
              <div key={task.title} className="flex items-center gap-4 py-5">
                <span className="w-12 text-xs tabular-nums text-muted">
                  {task.time}
                </span>

                <div className="h-8 w-px bg-border" />

                {task.done ? (
                  <CheckCircle2 size={19} className="text-primary" />
                ) : (
                  <Circle size={19} className="text-muted/50" />
                )}

                <span
                  className={`flex-1 text-sm ${
                    task.done ? "text-muted line-through" : "text-text"
                  }`}
                >
                  {task.title}
                </span>

                <span className="text-[10px] text-muted">
                  {String(index + 1).padStart(2, "0")}
                </span>
              </div>
            ))}
          </div>

          <button className="mt-5 flex items-center gap-2 text-xs text-muted transition-colors hover:text-primary">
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

          <button className="relative z-10 flex w-fit items-center gap-3 border-b border-current/30 pb-2 text-xs transition-opacity hover:opacity-60">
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
