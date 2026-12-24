import { BrowserRouter, Routes, Route } from "react-router-dom";

import AppLayout from "./appLayouts/AppLayout";
import Dashboard from "./pages/Dashboard";
import Tasks from "./pages/Tasks";
import Calendar from "./pages/Calendar";
import Assistant from "./pages/Assistant";
import Habits from "./pages/Habits";
import Notes from "./pages/Notes";
import Insights from "./pages/Insights";

function Placeholder({ title }: { title: string }) {
  return (
    <div className="rounded-xl border border-border bg-surface p-8">
      <h1 className="text-2xl font-semibold">{title}</h1>
      <p className="mt-3 text-muted">این بخش به‌زودی آماده می‌شود.</p>
    </div>
  );
}

function NotFound() {
  return <Placeholder title="صفحه موردنظر پیدا نشد" />;
}

export default function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route element={<AppLayout />}>
          <Route path="/" element={<Dashboard />} />
          <Route path="/tasks" element={<Tasks />} />
          <Route path="/calendar" element={<Calendar />} />
          <Route path="/assistant" element={<Assistant />} />
          <Route path="/habits" element={<Habits />} />
          <Route path="/notes" element={<Notes />} />
          <Route
            path="/insights"
            element={<Insights />}
          />
          <Route path="/settings" element={<Placeholder title="تنظیمات" />} />
          <Route path="*" element={<NotFound />} />
        </Route>
      </Routes>
    </BrowserRouter>
  );
}
