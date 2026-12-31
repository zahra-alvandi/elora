import { Outlet } from "react-router-dom";
import Sidebar from "../components/layout/Sidebar";
import Header from "../components/layout/Header";
import MobileNavigation from "../components/layout/MobileNavigation";
import NotificationScheduler from "../components/notifications/NotificationScheduler";

export default function AppLayout() {
  return (
    <div dir="rtl" className="min-h-screen bg-background text-text">
      <NotificationScheduler />

      <Sidebar />

      <div className="lg:mr-64 min-h-screen flex flex-col">
        <Header />

        <main className="flex-1 p-5 md:p-8 pb-24 lg:pb-8">
          <Outlet />
        </main>
      </div>

      <MobileNavigation />
    </div>
  );
}
