
import {
  BrowserRouter,
  Routes,
  Route,
} from "react-router-dom";

import AppLayout from "./appLayouts/AppLayout";
import Dashboard from "./pages/Dashboard";

function Placeholder({ title }: { title: string }) {
  return (
    <div className="p-8 bg-surface rounded-2xl border border-border">
      <h1 className="text-2xl font-semibold">{title}</h1>
      <p className="text-muted mt-3">
        این بخش به‌زودی آماده می‌شود.
      </p>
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
          <Route path="/tasks" element={<Placeholder title="وظایف من" />} />
          <Route path="/calendar" element={<Placeholder title="تقویم" />} />
          <Route path="/assistant" element={<Placeholder title="دستیار هوشمند" />} />
          <Route path="/habits" element={<Placeholder title="عادت‌ها" />} />
          <Route path="/notes" element={<Placeholder title="یادداشت‌ها" />} />
          <Route path="/insights" element={<Placeholder title="گزارش عملکرد" />} />
          <Route path="/settings" element={<Placeholder title="تنظیمات" />} />
          <Route path="*" element={<NotFound />} />
        </Route>
      </Routes>
    </BrowserRouter>
  );
}
