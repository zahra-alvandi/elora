import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import {
  ArrowRight,
  Eye,
  EyeOff,
  LockKeyhole,
  Mail,
  Sparkles,
} from "lucide-react";
import { getCurrentUser } from "../utils/auth";

export default function ForgotPassword() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState(false);
  const navigate = useNavigate();

  const handleSubmit = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setError("");
    setSuccess(false);

    const user = getCurrentUser();

    if (!user || user.email.toLowerCase() !== email.trim().toLowerCase()) {
      setError("حسابی با این ایمیل پیدا نشد.");
      return;
    }

    if (password.length < 8) {
      setError("رمز عبور باید حداقل ۸ کاراکتر باشد.");
      return;
    }

    if (password !== confirmPassword) {
      setError("تکرار رمز عبور با رمز جدید مطابقت ندارد.");
      return;
    }

    const updatedUser = {
      ...user,
      password,
    };

    localStorage.setItem("elora-user", JSON.stringify(updatedUser));
    localStorage.removeItem("elora-authenticated");
    sessionStorage.removeItem("elora-authenticated");

    setSuccess(true);

    setTimeout(() => {
      navigate("/login", { replace: true });
    }, 1800);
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
            to="/login"
            className="mb-12 flex w-fit items-center gap-2 text-sm text-muted transition hover:text-primary"
          >
            <ArrowRight size={16} />
            بازگشت به ورود
          </Link>

          <div className="mb-8">
            <div className="mb-6 flex h-11 w-11 items-center justify-center rounded-lg bg-primary/10 text-primary">
              <LockKeyhole size={21} />
            </div>

            <p className="mb-2 text-xs font-medium tracking-[0.2em] text-primary">
              RESET PASSWORD
            </p>

            <h1 className="text-3xl font-semibold text-text">
              بازیابی رمز عبور
            </h1>

            <p className="mt-3 text-sm leading-7 text-muted">
              ایمیل حساب کاربری و رمز عبور جدیدت رو وارد کن.
            </p>
          </div>

          <form onSubmit={handleSubmit} className="space-y-5">
            <div>
              <label className="mb-2 block text-sm font-medium text-text">
                ایمیل حساب کاربری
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
                رمز عبور جدید
              </label>

              <div className="relative">
                <LockKeyhole
                  size={17}
                  className="absolute right-3.5 top-1/2 -translate-y-1/2 text-muted"
                />
                <input
                  type={showPassword ? "text" : "password"}
                  required
                  minLength={8}
                  autoComplete="new-password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="حداقل ۸ کاراکتر"
                  className="w-full rounded-lg border border-border bg-background py-3.5 pl-11 pr-11 text-sm text-text outline-none transition placeholder:text-muted/60 focus:border-primary"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword((prev) => !prev)}
                  aria-label={showPassword ? "مخفی کردن رمز" : "نمایش رمز"}
                  className="absolute left-3.5 top-1/2 -translate-y-1/2 text-muted transition hover:text-text"
                >
                  {showPassword ? <EyeOff size={17} /> : <Eye size={17} />}
                </button>
              </div>
            </div>

            <div>
              <label className="mb-2 block text-sm font-medium text-text">
                تکرار رمز عبور جدید
              </label>

              <div className="relative">
                <LockKeyhole
                  size={17}
                  className="absolute right-3.5 top-1/2 -translate-y-1/2 text-muted"
                />
                <input
                  type={showConfirmPassword ? "text" : "password"}
                  required
                  minLength={8}
                  autoComplete="new-password"
                  value={confirmPassword}
                  onChange={(e) => setConfirmPassword(e.target.value)}
                  placeholder="رمز عبور جدید رو تکرار کن"
                  className="w-full rounded-lg border border-border bg-background py-3.5 pl-11 pr-11 text-sm text-text outline-none transition placeholder:text-muted/60 focus:border-primary"
                />
                <button
                  type="button"
                  onClick={() => setShowConfirmPassword((prev) => !prev)}
                  aria-label={
                    showConfirmPassword ? "مخفی کردن رمز" : "نمایش رمز"
                  }
                  className="absolute left-3.5 top-1/2 -translate-y-1/2 text-muted transition hover:text-text"
                >
                  {showConfirmPassword ? (
                    <EyeOff size={17} />
                  ) : (
                    <Eye size={17} />
                  )}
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

            {success && (
              <p
                role="status"
                className="rounded-lg border border-primary/20 bg-primary/10 px-4 py-3 text-sm text-primary"
              >
                رمز عبورت با موفقیت تغییر کرد. در حال انتقال به صفحه ورود...
              </p>
            )}

            <button
              type="submit"
              disabled={success}
              className="flex w-full items-center justify-center gap-2 rounded-lg bg-primary py-3.5 text-sm font-medium text-white transition hover:opacity-90 disabled:cursor-not-allowed disabled:opacity-60"
            >
              تغییر رمز عبور
              <ArrowRight size={17} />
            </button>
          </form>

          <p className="mt-8 text-center text-sm text-muted">
            رمزت رو به یاد آوردی؟{" "}
            <Link
              to="/login"
              className="font-semibold text-primary hover:opacity-75"
            >
              وارد شو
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
              A FRESH START
            </p>

            <h2 className="text-4xl font-medium leading-[1.5]">
              هر روز،
              <br />
              فرصتی تازه
              <br />
              برای شروع.
            </h2>

            <p className="mt-6 text-sm leading-8 text-white/75">
              با یک شروع تازه، دوباره روی هدف‌ها و برنامه‌هات تمرکز کن.
            </p>
          </div>

          <div className="relative flex items-center justify-between border-t border-white/20 pt-5 text-xs text-white/65">
            <span>YOUR PERSONAL SPACE</span>
            <span>ELORA</span>
          </div>
        </div>
      </div>
    </main>
  );
}
