import { useEffect, useState } from "react";
import { Bell, Search, Sun, Moon, ChevronDown } from "lucide-react";
import { useNavigate } from "react-router-dom";
import { useTheme } from "../../contexts/ThemeContext";
import { getCurrentUser } from "../../utils/auth";
import NotificationPanel from "../notifications/NotificationPanel";

export default function Header() {
  const { theme, toggleTheme } = useTheme();
  const navigate = useNavigate();

  const [user, setUser] = useState(getCurrentUser);
  const [showNotifications, setShowNotifications] = useState(false);

  const today = new Intl.DateTimeFormat("fa-IR", {
    weekday: "long",
    day: "numeric",
    month: "long",
  }).format(new Date());

  useEffect(() => {
    const updateUser = () => {
      setUser(getCurrentUser());
    };

    updateUser();

    window.addEventListener("elora-user-updated", updateUser);
    window.addEventListener("storage", updateUser);

    return () => {
      window.removeEventListener("elora-user-updated", updateUser);
      window.removeEventListener("storage", updateUser);
    };
  }, []);

  useEffect(() => {
    if (!showNotifications) return;

    const handleEscape = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        setShowNotifications(false);
      }
    };

    window.addEventListener("keydown", handleEscape);

    return () => {
      window.removeEventListener("keydown", handleEscape);
    };
  }, [showNotifications]);

  const userInitial = user?.name?.trim().charAt(0) || "U";

  return (
    <header className="relative z-30 flex min-h-20 items-center justify-between border-b border-border bg-surface px-5 py-4 md:px-8">
      {/* Page Context */}
      <div>
        <p className="mb-1 text-[10px] tracking-wider text-muted">
          فضای شخصی شما
        </p>

        <div className="flex items-center gap-3">
          <h2 className="text-base font-semibold">نمای کلی</h2>
          <span className="h-4 w-px bg-border" />
          <span className="text-xs text-muted">{today}</span>
        </div>
      </div>

      {/* Actions */}
      <div className="flex items-center gap-2 md:gap-3">
        {/* Search */}
        <button
          aria-label="جستجو"
          onClick={() => navigate("/tasks")}
          className="hidden h-10 items-center gap-2 rounded-lg border border-border px-3 text-muted transition-colors hover:border-primary/40 hover:text-text sm:flex"
        >
          <Search size={16} strokeWidth={1.7} />
          <span className="text-xs">جستجو</span>
          <kbd className="mr-3 rounded-md bg-background px-1.5 py-0.5 text-[10px]">
            /
          </kbd>
        </button>

        {/* Theme */}
        <button
          onClick={toggleTheme}
          aria-label="تغییر تم"
          className="flex h-10 w-10 items-center justify-center rounded-lg text-muted transition-colors hover:bg-background hover:text-primary"
        >
          {theme === "light" ? (
            <Moon size={18} strokeWidth={1.7} />
          ) : (
            <Sun size={18} strokeWidth={1.7} />
          )}
        </button>

        {/* Notifications */}
        <div className="relative">
          <button
            aria-label="اعلان‌ها"
            aria-expanded={showNotifications}
            onClick={() => setShowNotifications((prev) => !prev)}
            className="relative flex h-10 w-10 items-center justify-center rounded-lg text-muted transition-colors hover:bg-background hover:text-primary"
          >
            <Bell size={18} strokeWidth={1.7} />

            <span className="absolute right-2.5 top-2.5 h-1.5 w-1.5 rounded-full bg-primary ring-2 ring-surface" />
          </button>

          {showNotifications && (
            <>
              <button
                aria-label="بستن اعلان‌ها"
                onClick={() => setShowNotifications(false)}
                className="fixed inset-0 z-40 cursor-default"
              />

              <div className="absolute left-0 top-full z-50 mt-3 w-[min(360px,calc(100vw-32px))]">
                <NotificationPanel
                  onClose={() => setShowNotifications(false)}
                />
              </div>
            </>
          )}
        </div>

        <span className="mx-1 hidden h-7 w-px bg-border sm:block" />

        {/* Profile */}
        <button
          onClick={() => navigate("/settings")}
          aria-label="مشاهده پروفایل"
          className="flex items-center gap-2 rounded-lg p-1.5 transition-colors hover:bg-background"
        >
          <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-primary/15 text-sm font-semibold text-primary">
            {userInitial}
          </div>

          <div className="hidden text-right sm:block">
            <p className="max-w-32 truncate text-xs font-medium text-text">
              {user?.name || "کاربر ELORA"}
            </p>

            <p className="mt-0.5 text-[10px] text-muted">حساب شخصی</p>
          </div>

          <ChevronDown size={14} className="hidden text-muted sm:block" />
        </button>
      </div>
    </header>
  );
}
