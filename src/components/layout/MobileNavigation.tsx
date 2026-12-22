import { NavLink } from "react-router-dom";
import {
  LayoutDashboard,
  CheckSquare,
  CalendarDays,
  Sparkles,
  Menu,
} from "lucide-react";

const items = [
  { path: "/", title: "خانه", icon: LayoutDashboard },
  { path: "/tasks", title: "وظایف", icon: CheckSquare },
  { path: "/calendar", title: "تقویم", icon: CalendarDays },
  { path: "/assistant", title: "دستیار", icon: Sparkles },
];

export default function MobileNavigation() {
  return (
    <nav className="lg:hidden fixed bottom-0 inset-x-0 z-50 bg-surface border-t border-border px-2 py-3">
      <div className="flex items-center justify-around">
        {items.map(({ path, title, icon: Icon }) => (
          <NavLink
            key={path}
            to={path}
            end={path === "/"}
            className={({ isActive }) =>
              `flex flex-col items-center gap-1 text-xs ${
                isActive ? "text-primary" : "text-muted"
              }`
            }
          >
            <Icon size={21} />
            <span>{title}</span>
          </NavLink>
        ))}

        <button
          aria-label="سایر بخش‌ها"
          className="flex flex-col items-center gap-1 text-muted text-xs"
        >
          <Menu size={21} />
          <span>بیشتر</span>
        </button>
      </div>
    </nav>
  );
}
