import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import {
  ArrowLeft,
  Eye,
  EyeOff,
  LockKeyhole,
  Mail,
  Sparkles,
} from "lucide-react";
import { getCurrentUser } from "../utils/auth";

export default function Login() {
  const [showPassword, setShowPassword] = useState(false);
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [rememberMe, setRememberMe] = useState(true);
  const [error, setError] = useState("");
  const navigate = useNavigate();

  const handleSubmit = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setError("");

    const user = getCurrentUser();

    if (!user) {
      setError("حساب کاربری‌ای پیدا نشد. ابتدا ثبت‌نام کن.");
      return;
    }

    const normalizedEmail = email.trim().toLowerCase();
    const savedEmail = user.email.trim().toLowerCase();

    if (normalizedEmail !== savedEmail || password !== user.password) {
      setError("ایمیل یا رمز عبور اشتباه است.");
      return;
    }

    if (rememberMe) {
      localStorage.setItem("elora-authenticated", "true");
      sessionStorage.removeItem("elora-authenticated");
    } else {
      sessionStorage.setItem("elora-authenticated", "true");
      localStorage.removeItem("elora-authenticated");
    }

    navigate("/");
  };

  return (
    <main
      dir="rtl"
      className="relative flex min-h-screen items-center justify-center overflow-hidden bg-background px-5 py-10"
    >
      <div className="pointer-events-none absolute -right-32 -top-32 h-96 w-96 rounded-full bg-primary/10 blur-3xl" />
      <div className="pointer-events-none absolute -bottom-40 -left-32 h-96 w-96 rounded-full bg-primary/10 blur-3xl" />

      <div className="relative grid w-full max-w-5xl overflow-hidden rounded-lg border border-border bg-surface shadow-sm lg:grid-cols-2">
        <div className="flex flex-col justify-center px-6 py-10 sm:px-12 sm:py-14">
          <Link
            to="/"
            className="mb-12 flex w-fit items-center gap-2 text-sm text-muted transition hover:text-primary"
          >
            <ArrowLeft size={16} />
            بازگشت به صفحه اصلی
          </Link>

          <div className="mb-8">
            <div className="mb-6 flex h-11 w-11 items-center justify-center rounded-lg bg-primary/10 text-primary">
              <Sparkles size={21} />
            </div>

            <p className="mb-2 text-xs font-medium tracking-[0.2em] text-primary">
              WELCOME BACK
            </p>

            <h1 className="text-3xl font-semibold text-text">خوش برگشتی!</h1>

            <p className="mt-3 text-sm leading-7 text-muted">
              وارد حساب کاربریت شو و برنامه‌هات رو با نظم بیشتری ادامه بده.
            </p>
          </div>

          <form onSubmit={handleSubmit} className="space-y-5">
            <div>
              <label className="mb-2 block text-sm font-medium text-text">
                ایمیل
              </label>

              <div className="relative">
                <Mail
                  size={17}
                  className="absolute right-3.5 top-1/2 -translate-y-1/2 text-muted"
                />

                <input
                  type="email"
                  required
                  autoComplete="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="example@email.com"
                  dir="ltr"
                  className="w-full rounded-lg border border-border bg-background py-3.5 pl-4 pr-11 text-sm text-text outline-none transition placeholder:text-muted/60 focus:border-primary"
                />
              </div>
            </div>

            <div>
              <label className="mb-2 block text-sm font-medium text-text">
                رمز عبور
              </label>

              <div className="relative">
                <LockKeyhole
                  size={17}
                  className="absolute right-3.5 top-1/2 -translate-y-1/2 text-muted"
                />

                <input
                  type={showPassword ? "text" : "password"}
                  required
                  autoComplete="current-password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="رمز عبورت رو وارد کن"
                  className="w-full rounded-lg border border-border bg-background py-3.5 pl-11 pr-11 text-sm text-text outline-none transition placeholder:text-muted/60 focus:border-primary"
                />

                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  aria-label={showPassword ? "مخفی کردن رمز" : "نمایش رمز"}
                  className="absolute left-3.5 top-1/2 -translate-y-1/2 text-muted transition hover:text-text"
                >
                  {showPassword ? <EyeOff size={17} /> : <Eye size={17} />}
                </button>
              </div>
            </div>

            {error && (
              <p
                role="alert"
                className="rounded-lg border border-destructive/20 bg-destructive/10 px-4 py-3 text-sm text-destructive"
              >
                {error}
              </p>
            )}

            <div className="flex items-center justify-between gap-3 text-sm">
              <label className="flex cursor-pointer items-center gap-2 text-muted">
                <input
                  type="checkbox"
                  checked={rememberMe}
                  onChange={(e) => setRememberMe(e.target.checked)}
                  className="h-4 w-4 accent-primary"
                />
                مرا به خاطر بسپار
              </label>

              <Link
                to="/forgot-password"
                className="font-medium text-primary transition hover:opacity-75"
              >
                فراموشی رمز عبور؟
              </Link>
            </div>

            <button
              type="submit"
              className="flex w-full items-center justify-center gap-2 rounded-lg bg-primary py-3.5 text-sm font-medium text-white transition hover:opacity-90"
            >
              ورود به حساب
              <ArrowLeft size={17} />
            </button>
          </form>

          <p className="mt-8 text-center text-sm text-muted">
            هنوز حساب کاربری نداری؟{" "}
            <Link
              to="/register"
              className="font-semibold text-primary hover:opacity-75"
            >
              ثبت‌نام کن
            </Link>
          </p>
        </div>

        <div className="relative hidden min-h-[620px] flex-col justify-between overflow-hidden bg-[#89977c] p-12 text-white lg:flex">
          <div className="absolute -left-24 top-20 h-80 w-80 rounded-full border border-white/15" />
          <div className="absolute -left-12 top-32 h-56 w-56 rounded-full border border-white/15" />
          <div className="absolute -bottom-32 -right-24 h-96 w-96 rounded-full border border-white/15" />

          <div className="relative flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-lg border border-white/30">
              <Sparkles size={20} />
            </div>
            <span className="text-xl font-semibold tracking-wide">ELORA</span>
          </div>

          <div className="relative max-w-sm">
            <p className="mb-5 text-xs tracking-[0.25em] text-white/70">
              PLAN WITH PURPOSE
            </p>

            <h2 className="text-4xl font-medium leading-[1.5]">
              روزهات رو
              <br />
              آگاهانه‌تر
              <br />
              زندگی کن.
            </h2>

            <p className="mt-6 text-sm leading-8 text-white/75">
              فضایی برای مدیریت وظایف، ساخت عادت‌های بهتر و تبدیل برنامه‌هات به
              قدم‌هایی واقعی.
            </p>
          </div>

          <div className="relative flex items-center justify-between border-t border-white/20 pt-5 text-xs text-white/65">
            <span>YOUR PERSONAL SPACE</span>
            <span>01 — 2026</span>
          </div>
        </div>
      </div>
    </main>
  );
}
