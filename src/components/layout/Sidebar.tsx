import { useEffect, useState } from "react";
import { NavLink, useNavigate } from "react-router-dom";
import {
  LayoutDashboard,
  CheckSquare,
  CalendarDays,
  Sparkles,
  Repeat,
  NotebookPen,
  ChartNoAxesCombined,
  Settings,
  Leaf,
  ArrowUpLeft,
  LogOut,
} from "lucide-react";
import { logout, getCurrentUser } from "../../utils/auth";

const menuItems = [
  { title: "نمای کلی", path: "/", icon: LayoutDashboard },
  { title: "وظایف من", path: "/tasks", icon: CheckSquare },
  { title: "تقویم", path: "/calendar", icon: CalendarDays },
  { title: "دستیار هوشمند", path: "/assistant", icon: Sparkles },
  { title: "عادت‌ها", path: "/habits", icon: Repeat },
  { title: "یادداشت‌ها", path: "/notes", icon: NotebookPen },
  { title: "گزارش عملکرد", path: "/insights", icon: ChartNoAxesCombined },
];

export default function Sidebar() {
  const navigate = useNavigate();
  const [user, setUser] = useState(getCurrentUser);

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

  const handleLogout = () => {
    logout();
    navigate("/login", { replace: true });
  };

  const userInitial = user?.name?.trim().charAt(0) || "U";

  return (
    <aside className="fixed right-0 top-0 z-40 hidden h-screen w-[272px] flex-col border-l border-border/70 bg-surface px-7 py-8 lg:flex">
      {/* Brand */}
      <div className="mb-12">
        <div className="flex items-center gap-3">
          <div className="flex h-10 w-10 items-center justify-center rounded-full border border-primary/30">
            <Leaf size={19} strokeWidth={1.4} className="text-primary" />
          </div>

          <div>
            <h1 className="font-serif text-[27px] leading-none tracking-[0.16em]">
              ELORA
            </h1>
            <p className="mt-1.5 text-[9px] tracking-[0.22em] text-muted">
              PERSONAL SPACE
            </p>
          </div>
        </div>

        <p className="mt-5 text-[11px] leading-7 text-muted">
          فضایی برای زندگی هدفمند،
          <br />
          با تمرکز بر آنچه اهمیت دارد.
        </p>
      </div>

      {/* Navigation */}
      <div className="mb-4 flex items-center justify-between">
        <span className="text-[10px] font-medium tracking-widest text-muted">
          فضای شخصی
        </span>
        <span className="h-px w-12 bg-border" />
      </div>

      <nav className="flex flex-col gap-1">
        {menuItems.map(({ title, path, icon: Icon }) => (
          <NavLink
            key={path}
            to={path}
            end={path === "/"}
            className={({ isActive }) =>
              `group relative flex items-center gap-3.5 px-3.5 py-3 text-[13px] transition-all duration-200 ${
                isActive
                  ? "rounded-lg bg-primary/10 font-semibold text-text"
                  : "text-muted hover:rounded-lg hover:bg-background hover:text-text"
              }`
            }
          >
            {({ isActive }) => (
              <>
                {isActive && (
                  <span className="absolute bottom-2 right-0 top-2 w-[2px] bg-primary" />
                )}

                <Icon
                  size={18}
                  strokeWidth={isActive ? 2 : 1.5}
                  className={
                    isActive
                      ? "text-primary"
                      : "text-muted transition-colors group-hover:text-primary"
                  }
                />

                <span>{title}</span>

                {isActive && (
                  <span className="mr-auto h-1.5 w-1.5 rounded-full bg-primary" />
                )}
              </>
            )}
          </NavLink>
        ))}
      </nav>

      {/* Bottom */}
      <div className="mt-auto">
        <div className="mb-4 h-px bg-border" />

        <NavLink
          to="/settings"
          className={({ isActive }) =>
            `flex items-center gap-3.5 rounded-lg px-3.5 py-3 text-[13px] transition-colors ${
              isActive
                ? "bg-primary/10 text-primary"
                : "text-muted hover:bg-background hover:text-text"
            }`
          }
        >
          <Settings size={18} strokeWidth={1.5} />
          تنظیمات
        </NavLink>

        {/* User Profile */}
        <div className="mt-3 flex items-center gap-3 rounded-lg bg-background p-3">
          <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-primary/10 text-sm font-semibold text-primary">
            {userInitial}
          </div>

          <div className="min-w-0 flex-1">
            <p className="truncate text-xs font-medium text-text">
              {user?.name || "کاربر ELORA"}
            </p>

            <p className="truncate text-[10px] text-muted" dir="ltr">
              {user?.email || ""}
            </p>
          </div>
        </div>

        {/* Logout */}
        <button
          onClick={handleLogout}
          className="mt-2 flex w-full items-center gap-3.5 rounded-lg px-3.5 py-3 text-[13px] text-muted transition-colors hover:bg-red-500/10 hover:text-red-500"
        >
          <LogOut size={18} strokeWidth={1.5} />
          خروج از حساب
        </button>

        <div className="mt-5 border-t border-border/60 pt-4">
          <div className="flex items-center justify-between">
            <span className="text-[9px] tracking-widest text-muted/70">
              ELORA © 2026
            </span>
            <ArrowUpLeft size={13} className="text-primary/70" />
          </div>
        </div>
      </div>
    </aside>
  );
}
