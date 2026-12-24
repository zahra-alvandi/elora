import { useEffect, useState } from "react";
import { NavLink, useLocation } from "react-router-dom";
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
} from "lucide-react";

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

// The pill behind the icon marks the active tab
const iconClass = (active: boolean) =>
  `flex h-7 w-12 items-center justify-center rounded-full transition-colors ${
    active ? "bg-primary/15" : ""
  }`;

export default function MobileNavigation() {
  const [isMoreOpen, setIsMoreOpen] = useState(false);
  const { pathname } = useLocation();

  const isMoreActive = moreItems.some(
    (item) => pathname === item.path || pathname.startsWith(`${item.path}/`),
  );
  const moreHighlighted = isMoreOpen || isMoreActive;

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
        className={`fixed inset-x-0 bottom-[calc(4rem+env(safe-area-inset-bottom))] z-[70] mx-auto max-w-lg rounded-t-2xl border-t border-border bg-background p-2 transition-all duration-200 motion-reduce:transition-none ${
          isMoreOpen
            ? "visible translate-y-0 opacity-100"
            : "invisible translate-y-4 opacity-0"
        }`}
      >
        {moreItems.map(({ path, title, icon: Icon }) => (
          <NavLink
            key={path}
            to={path}
            onClick={() => setIsMoreOpen(false)}
            className={({ isActive }) =>
              `flex items-center gap-4 rounded-xl px-4 py-3.5 text-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary ${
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
