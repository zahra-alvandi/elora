import { useEffect, useState } from "react";
import {
  User,
  Palette,
  Bell,
  Brain,
  Shield,
  Moon,
  Sun,
  Monitor,
  Save,
  RotateCcw,
} from "lucide-react";
import { useTheme } from "../contexts/ThemeContext";
import { getCurrentUser } from "../utils/auth";

type SettingsData = {
  name: string;
  email: string;
  taskReminders: boolean;
  habitReminders: boolean;
  dailySummary: boolean;
  assistantTone: "friendly" | "professional" | "concise";
  assistantLanguage: "fa" | "en";
};

const STORAGE_KEY = "elora-settings";

const defaultSettings: SettingsData = {
  name: "",
  email: "",
  taskReminders: true,
  habitReminders: true,
  dailySummary: false,
  assistantTone: "friendly",
  assistantLanguage: "fa",
};

const sections = [
  { id: "profile", label: "حساب کاربری", icon: User },
  { id: "appearance", label: "ظاهر برنامه", icon: Palette },
  { id: "notifications", label: "اعلان‌ها", icon: Bell },
  { id: "assistant", label: "دستیار هوشمند", icon: Brain },
  { id: "privacy", label: "حریم خصوصی", icon: Shield },
];

function SettingSection({
  id,
  title,
  description,
  icon: Icon,
  children,
}: {
  id: string;
  title: string;
  description: string;
  icon: React.ElementType;
  children: React.ReactNode;
}) {
  return (
    <section
      id={id}
      className="scroll-mt-24 rounded-lg border border-border bg-surface"
    >
      <div className="flex items-start gap-3 border-b border-border p-5 sm:p-6">
        <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-background text-primary">
          <Icon size={19} strokeWidth={1.7} />
        </div>

        <div>
          <h2 className="font-semibold text-text">{title}</h2>
          <p className="mt-1 text-sm text-muted">{description}</p>
        </div>
      </div>

      <div className="divide-y divide-border px-5 sm:px-6">{children}</div>
    </section>
  );
}

function Toggle({
  checked,
  onChange,
}: {
  checked: boolean;
  onChange: (value: boolean) => void;
}) {
  return (
    <button
      type="button"
      onClick={() => onChange(!checked)}
      aria-pressed={checked}
      className={`relative h-6 w-11 shrink-0 rounded-full transition-colors ${
        checked ? "bg-primary" : "bg-border"
      }`}
    >
      <span
        className={`absolute top-1 h-4 w-4 rounded-full bg-white transition-all ${
          checked ? "right-1" : "right-6"
        }`}
      />
    </button>
  );
}

export default function Settings() {
  const { theme, setTheme } = useTheme();

  const [savedMessage, setSavedMessage] = useState(false);
  const [errorMessage, setErrorMessage] = useState("");

  const [settings, setSettings] = useState<SettingsData>(() => {
    const user = getCurrentUser();

    try {
      const saved = localStorage.getItem(STORAGE_KEY);
      const preferences = saved ? JSON.parse(saved) : {};

      return {
        ...defaultSettings,
        ...preferences,
        name: user?.name ?? "",
        email: user?.email ?? "",
      };
    } catch {
      return {
        ...defaultSettings,
        name: user?.name ?? "",
        email: user?.email ?? "",
      };
    }
  });

  useEffect(() => {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(settings));
  }, [settings]);

  const update = <K extends keyof SettingsData>(
    key: K,
    value: SettingsData[K],
  ) => {
    setSettings((prev) => ({ ...prev, [key]: value }));
    setSavedMessage(false);
    setErrorMessage("");
  };

  const saveSettings = () => {
    setErrorMessage("");

    const user = getCurrentUser();

    if (!user) {
      setErrorMessage("اطلاعات حساب کاربری پیدا نشد.");
      return;
    }

    if (!settings.name.trim()) {
      setErrorMessage("نام و نام خانوادگی نمی‌تواند خالی باشد.");
      return;
    }

    const normalizedEmail = settings.email.trim().toLowerCase();

    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(normalizedEmail)) {
      setErrorMessage("لطفاً یک ایمیل معتبر وارد کن.");
      return;
    }

    const updatedUser = {
      ...user,
      name: settings.name.trim(),
      email: normalizedEmail,
    };

    const updatedSettings = {
      ...settings,
      name: updatedUser.name,
      email: updatedUser.email,
    };

    localStorage.setItem("elora-user", JSON.stringify(updatedUser));
    localStorage.setItem(STORAGE_KEY, JSON.stringify(updatedSettings));

    setSettings(updatedSettings);

    window.dispatchEvent(new Event("elora-user-updated"));

    setSavedMessage(true);
    window.setTimeout(() => setSavedMessage(false), 2500);
  };

  const resetSettings = () => {
    const user = getCurrentUser();

    setSettings({
      ...defaultSettings,
      name: user?.name ?? "",
      email: user?.email ?? "",
    });

    setTheme("system");
    setSavedMessage(false);
    setErrorMessage("");
  };

  const inputClass =
    "mt-2 w-full rounded-lg border border-border bg-background px-3.5 py-3 text-sm text-text outline-none transition focus:border-primary";

  return (
    <div className="mx-auto max-w-5xl space-y-7 pb-10" dir="rtl">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="mb-2 text-xs font-medium tracking-widest text-primary">
            PREFERENCES
          </p>

          <h1 className="text-2xl font-semibold text-text sm:text-3xl">
            تنظیمات
          </h1>

          <p className="mt-2 text-sm text-muted">
            فضای ELORA رو مطابق سلیقه خودت تنظیم کن.
          </p>
        </div>

        <div className="flex items-center gap-2">
          <button
            onClick={resetSettings}
            className="flex items-center gap-2 rounded-lg border border-border px-3.5 py-2.5 text-sm text-muted transition hover:bg-background"
          >
            <RotateCcw size={15} />
            بازنشانی
          </button>

          <button
            onClick={saveSettings}
            className="flex items-center gap-2 rounded-lg bg-primary px-4 py-2.5 text-sm font-medium text-white transition hover:opacity-90"
          >
            <Save size={15} />
            ذخیره تغییرات
          </button>
        </div>
      </div>

      {savedMessage && (
        <div className="rounded-lg border border-primary/30 bg-primary/10 px-4 py-3 text-sm text-primary">
          تغییرات با موفقیت ذخیره شدند.
        </div>
      )}

      {errorMessage && (
        <div className="rounded-lg border border-destructive/30 bg-destructive/10 px-4 py-3 text-sm text-destructive">
          {errorMessage}
        </div>
      )}

      <div className="flex gap-2 overflow-x-auto pb-1">
        {sections.map((section) => (
          <a
            key={section.id}
            href={`#${section.id}`}
            className="flex shrink-0 items-center gap-2 rounded-lg border border-border bg-surface px-3.5 py-2.5 text-sm text-muted transition hover:border-primary hover:text-primary"
          >
            <section.icon size={16} />
            {section.label}
          </a>
        ))}
      </div>

      <div className="space-y-5">
        <SettingSection
          id="profile"
          title="حساب کاربری"
          description="اطلاعات پایه حساب خودت رو مدیریت کن."
          icon={User}
        >
          <div className="grid gap-5 py-5 sm:grid-cols-2">
            <label className="text-sm font-medium text-text">
              نام و نام خانوادگی
              <input
                value={settings.name}
                onChange={(e) => update("name", e.target.value)}
                placeholder="نام خودت رو وارد کن"
                className={inputClass}
              />
            </label>

            <label className="text-sm font-medium text-text">
              آدرس ایمیل
              <input
                type="email"
                value={settings.email}
                onChange={(e) => update("email", e.target.value)}
                placeholder="example@email.com"
                className={inputClass}
                dir="ltr"
              />
            </label>
          </div>
        </SettingSection>

        <SettingSection
          id="appearance"
          title="ظاهر برنامه"
          description="نحوه نمایش محیط ELORA رو انتخاب کن."
          icon={Palette}
        >
          <div className="py-5">
            <p className="mb-4 text-sm font-medium text-text">پوسته برنامه</p>

            <div className="grid grid-cols-3 gap-3">
              {[
                { value: "light", label: "روشن", icon: Sun },
                { value: "dark", label: "تاریک", icon: Moon },
                { value: "system", label: "سیستم", icon: Monitor },
              ].map((item) => {
                const Icon = item.icon;
                const active = theme === item.value;

                return (
                  <button
                    key={item.value}
                    onClick={() => setTheme(item.value as typeof theme)}
                    className={`flex flex-col items-center gap-3 rounded-lg border p-4 transition ${
                      active
                        ? "border-primary bg-primary/10 text-primary"
                        : "border-border bg-background text-muted hover:border-primary/50"
                    }`}
                  >
                    <Icon size={21} />
                    <span className="text-sm">{item.label}</span>

                    {active && (
                      <span className="h-1.5 w-1.5 rounded-full bg-primary" />
                    )}
                  </button>
                );
              })}
            </div>
          </div>
        </SettingSection>

        <SettingSection
          id="notifications"
          title="اعلان‌ها"
          description="مشخص کن چه یادآوری‌هایی دریافت کنی."
          icon={Bell}
        >
          {[
            {
              key: "taskReminders" as const,
              title: "یادآوری وظایف",
              description: "یادآوری وظایف نزدیک به موعد انجام",
            },
            {
              key: "habitReminders" as const,
              title: "یادآوری عادت‌ها",
              description: "یادآوری زمان انجام عادت‌های روزانه",
            },
            {
              key: "dailySummary" as const,
              title: "گزارش روزانه",
              description: "دریافت خلاصه‌ای از عملکرد روزانه",
            },
          ].map((item) => (
            <div
              key={item.key}
              className="flex items-center justify-between gap-4 py-5"
            >
              <div>
                <p className="text-sm font-medium text-text">{item.title}</p>
                <p className="mt-1 text-xs text-muted">{item.description}</p>
              </div>

              <Toggle
                checked={settings[item.key]}
                onChange={(value) => update(item.key, value)}
              />
            </div>
          ))}
        </SettingSection>

        <SettingSection
          id="assistant"
          title="دستیار هوشمند"
          description="نحوه تعامل دستیار ELORA رو شخصی‌سازی کن."
          icon={Brain}
        >
          <div className="space-y-5 py-5">
            <div>
              <label className="text-sm font-medium text-text">
                لحن پاسخ‌گویی
              </label>

              <p className="mt-1 text-xs text-muted">
                دستیار با چه لحنی باهات صحبت کنه؟
              </p>

              <div className="mt-3 grid grid-cols-1 gap-2 sm:grid-cols-3">
                {[
                  { value: "friendly", label: "دوستانه" },
                  { value: "professional", label: "حرفه‌ای" },
                  { value: "concise", label: "مختصر و مفید" },
                ].map((item) => (
                  <button
                    key={item.value}
                    onClick={() =>
                      update(
                        "assistantTone",
                        item.value as SettingsData["assistantTone"],
                      )
                    }
                    className={`rounded-lg border px-3 py-3 text-sm transition ${
                      settings.assistantTone === item.value
                        ? "border-primary bg-primary/10 text-primary"
                        : "border-border bg-background text-muted hover:border-primary/50"
                    }`}
                  >
                    {item.label}
                  </button>
                ))}
              </div>
            </div>

            <div>
              <label className="text-sm font-medium text-text">
                زبان پاسخ‌گویی
              </label>

              <select
                value={settings.assistantLanguage}
                onChange={(e) =>
                  update(
                    "assistantLanguage",
                    e.target.value as SettingsData["assistantLanguage"],
                  )
                }
                className={inputClass}
              >
                <option value="fa">فارسی</option>
                <option value="en">English</option>
              </select>
            </div>
          </div>
        </SettingSection>

        <SettingSection
          id="privacy"
          title="حریم خصوصی"
          description="مدیریت اطلاعات و داده‌های ذخیره‌شده."
          icon={Shield}
        >
          <div className="flex flex-col gap-3 py-5 sm:flex-row sm:items-center sm:justify-between">
            <div>
              <p className="text-sm font-medium text-text">اطلاعات ذخیره‌شده</p>

              <p className="mt-1 text-xs text-muted">
                اطلاعات فعلی برنامه روی همین دستگاه ذخیره می‌شوند.
              </p>
            </div>

            <span className="w-fit rounded-md bg-primary/10 px-3 py-1.5 text-xs text-primary">
              Local storage
            </span>
          </div>
        </SettingSection>
      </div>

      <div className="flex items-center justify-between border-t border-border pt-5 text-xs text-muted">
        <span>ELORA · Personal Planner</span>
        <span>Version 1.0.0</span>
      </div>
    </div>
  );
}
