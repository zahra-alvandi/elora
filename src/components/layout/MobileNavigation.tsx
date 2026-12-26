import { useEffect, useState } from "react";
import { NavLink, useLocation, useNavigate } from "react-router-dom";
import {
  LayoutDashboard,
  CheckSquare,
  CalendarDays,
  Sparkles,
  Menu,
  X,
  Repeat2,
  NotebookPen,
  ChartNoAxesCombined,
  Settings2,
  LogOut,
} from "lucide-react";

import { getCurrentUser, logout } from "../../utils/auth";

const mainItems = [
  { path: "/", title: "خانه", icon: LayoutDashboard },
  { path: "/tasks", title: "وظایف", icon: CheckSquare },
  { path: "/calendar", title: "تقویم", icon: CalendarDays },
  { path: "/assistant", title: "دستیار", icon: Sparkles },
];

const moreItems = [
  { path: "/habits", title: "عادت‌ها", icon: Repeat2 },
  { path: "/notes", title: "یادداشت‌ها", icon: NotebookPen },
  { path: "/insights", title: "گزارش‌ها", icon: ChartNoAxesCombined },
  { path: "/settings", title: "تنظیمات", icon: Settings2 },
];

const tabClass = (active: boolean) =>
  `flex h-16 flex-1 flex-col items-center justify-center gap-1 text-[11px] focus-visible:outline-none focus-visible:bg-muted ${
    active ? "font-bold text-primary" : "font-medium text-muted-foreground"
  }`;

const iconClass = (active: boolean) =>
  `flex h-7 w-12 items-center justify-center rounded-full transition-colors ${
    active ? "bg-primary/15" : ""
  }`;

export default function MobileNavigation() {
  const [isMoreOpen, setIsMoreOpen] = useState(false);
  const { pathname } = useLocation();
  const navigate = useNavigate();
  const user = getCurrentUser();

  const isMoreActive = moreItems.some(
    (item) => pathname === item.path || pathname.startsWith(`${item.path}/`),
  );

  const moreHighlighted = isMoreOpen || isMoreActive;

  const handleLogout = () => {
    logout();
    setIsMoreOpen(false);
    navigate("/login", { replace: true });
  };

  useEffect(() => {
    setIsMoreOpen(false);
  }, [pathname]);

  useEffect(() => {
    if (!isMoreOpen) return;

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") setIsMoreOpen(false);
    };

    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [isMoreOpen]);

  return (
    <div dir="rtl" className="lg:hidden">
      {isMoreOpen && (
        <div
          aria-hidden="true"
          onClick={() => setIsMoreOpen(false)}
          className="fixed inset-0 z-[60] bg-black/50"
        />
      )}

      {/* More menu */}
      <section
        aria-label="بخش‌های بیشتر"
        aria-hidden={!isMoreOpen}
        className={`fixed inset-x-0 bottom-[calc(4rem+env(safe-area-inset-bottom))] z-[70] mx-auto max-w-lg rounded-t-2xl border-t border-border bg-background p-3 transition-all duration-200 motion-reduce:transition-none ${
          isMoreOpen
            ? "visible translate-y-0 opacity-100"
            : "invisible translate-y-4 opacity-0"
        }`}
      >
        <div className="space-y-1">
          {moreItems.map(({ path, title, icon: Icon }) => (
            <NavLink
              key={path}
              to={path}
              onClick={() => setIsMoreOpen(false)}
              tabIndex={isMoreOpen ? 0 : -1}
              className={({ isActive }) =>
                `flex items-center gap-4 rounded-lg px-4 py-3.5 text-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary ${
                  isActive
                    ? "bg-primary/10 font-bold text-primary"
                    : "font-medium text-foreground active:bg-muted"
                }`
              }
            >
              <Icon size={20} strokeWidth={1.8} />
              {title}
            </NavLink>
          ))}
        </div>

        <div className="my-3 border-t border-border" />

        {/* User profile */}
        {user && (
          <div className="flex items-center gap-3 rounded-lg bg-muted/50 p-3">
            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-primary/15 text-base font-bold text-primary">
              {user.name?.charAt(0) || "U"}
            </div>

            <div className="min-w-0 flex-1">
              <p className="truncate text-sm font-semibold text-foreground">
                {user.name}
              </p>
              <p className="truncate text-xs text-muted-foreground">
                {user.email}
              </p>
            </div>
          </div>
        )}

        {/* Logout */}
        <button
          type="button"
          onClick={handleLogout}
          tabIndex={isMoreOpen ? 0 : -1}
          className="mt-2 flex w-full items-center gap-4 rounded-lg px-4 py-3.5 text-sm font-medium text-destructive transition-colors hover:bg-destructive/10 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-destructive"
        >
          <LogOut size={20} strokeWidth={1.8} />
          خروج از حساب
        </button>
      </section>

      {/* Bottom bar */}
      <nav className="fixed inset-x-0 bottom-0 z-[80] border-t border-border bg-background pb-[env(safe-area-inset-bottom)]">
        <div className="mx-auto flex max-w-lg">
          {mainItems.map(({ path, title, icon: Icon }) => (
            <NavLink
              key={path}
              to={path}
              end={path === "/"}
              onClick={() => setIsMoreOpen(false)}
              className={({ isActive }) => tabClass(isActive && !isMoreOpen)}
            >
              {({ isActive }) => (
                <>
                  <span className={iconClass(isActive && !isMoreOpen)}>
                    <Icon size={20} strokeWidth={1.8} />
                  </span>
                  {title}
                </>
              )}
            </NavLink>
          ))}

          <button
            type="button"
            onClick={() => setIsMoreOpen((prev) => !prev)}
            aria-expanded={isMoreOpen}
            className={tabClass(moreHighlighted)}
          >
            <span className={iconClass(moreHighlighted)}>
              {isMoreOpen ? <X size={20} /> : <Menu size={20} />}
            </span>
            بیشتر
          </button>
        </div>
      </nav>
    </div>
  );
}
