import { useState, type FormEvent } from "react";
import { Link, useNavigate } from "react-router-dom";
import {
  ArrowLeft,
  Eye,
  EyeOff,
  Mail,
  LockKeyhole,
  User,
  Sparkles,
} from "lucide-react";

type UserData = {
  name: string;
  email: string;
  password: string;
};

export default function Register() {
  const navigate = useNavigate();

  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState("");

  const handleSubmit = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setError("");

    if (password.length < 8) {
      setError("رمز عبور باید حداقل ۸ کاراکتر باشد.");
      return;
    }

    if (password !== confirmPassword) {
      setError("رمزهای عبور با هم مطابقت ندارند.");
      return;
    }

    const existingUser = localStorage.getItem("elora-user");

    if (existingUser) {
      const user: UserData = JSON.parse(existingUser);

      if (user.email.toLowerCase() === email.trim().toLowerCase()) {
        setError("با این ایمیل قبلاً حساب ساخته شده است.");
        return;
      }
    }

    const newUser: UserData = {
      name: name.trim(),
      email: email.trim().toLowerCase(),
      password,
    };

    localStorage.setItem("elora-user", JSON.stringify(newUser));
    localStorage.setItem("elora-authenticated", "true");

    navigate("/", { replace: true });
  };

  const inputClass =
    "w-full rounded-lg border border-border bg-background py-3.5 pl-4 pr-11 text-sm text-text outline-none transition placeholder:text-muted/60 focus:border-primary";

  return (
    <main
      dir="rtl"
      className="relative flex min-h-screen items-center justify-center overflow-hidden bg-background px-5 py-10"
    >
      <div className="pointer-events-none absolute -right-32 -top-32 h-96 w-96 rounded-full bg-primary/10 blur-3xl" />
      <div className="pointer-events-none absolute -bottom-40 -left-32 h-96 w-96 rounded-full bg-primary/10 blur-3xl" />

      <div className="relative grid w-full max-w-5xl overflow-hidden rounded-lg border border-border bg-surface shadow-sm lg:grid-cols-2">
        <div className="flex flex-col justify-center px-6 py-10 sm:px-12 sm:py-12">
          <Link
            to="/login"
            className="mb-9 flex w-fit items-center gap-2 text-sm text-muted transition hover:text-primary"
          >
            <ArrowLeft size={16} />
            بازگشت به ورود
          </Link>

          <div className="mb-7">
            <div className="mb-5 flex h-11 w-11 items-center justify-center rounded-lg bg-primary/10 text-primary">
              <Sparkles size={21} />
            </div>

            <p className="mb-2 text-xs font-medium tracking-[0.2em] text-primary">
              CREATE YOUR SPACE
            </p>

            <h1 className="text-3xl font-semibold text-text">شروعی تازه!</h1>

            <p className="mt-3 text-sm leading-7 text-muted">
              حساب خودت رو بساز و فضای شخصی‌ات رو در ELORA شکل بده.
            </p>
          </div>

          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label className="mb-2 block text-sm font-medium text-text">
                نام و نام خانوادگی
              </label>
              <div className="relative">
                <User
                  size={17}
                  className="absolute right-3.5 top-1/2 -translate-y-1/2 text-muted"
                />
                <input
                  required
                  autoComplete="name"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="نام خودت رو وارد کن"
                  className={inputClass}
                />
              </div>
            </div>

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
                  className={inputClass}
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
                  autoComplete="new-password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="حداقل ۸ کاراکتر"
                  className={inputClass}
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  aria-label={showPassword ? "مخفی کردن رمز" : "نمایش رمز"}
                  className="absolute left-3.5 top-1/2 -translate-y-1/2 text-muted hover:text-text"
                >
                  {showPassword ? <EyeOff size={17} /> : <Eye size={17} />}
                </button>
              </div>
            </div>

            <div>
              <label className="mb-2 block text-sm font-medium text-text">
                تکرار رمز عبور
              </label>
              <div className="relative">
                <LockKeyhole
                  size={17}
                  className="absolute right-3.5 top-1/2 -translate-y-1/2 text-muted"
                />
                <input
                  type="password"
                  required
                  autoComplete="new-password"
                  value={confirmPassword}
                  onChange={(e) => setConfirmPassword(e.target.value)}
                  placeholder="رمز عبورت رو دوباره وارد کن"
                  className={inputClass}
                />
              </div>
            </div>

            {error && (
              <p className="rounded-lg border border-red-500/20 bg-red-500/10 px-3 py-2.5 text-sm text-red-500">
                {error}
              </p>
            )}

            <button
              type="submit"
              className="flex w-full items-center justify-center gap-2 rounded-lg bg-primary py-3.5 text-sm font-medium text-white transition hover:opacity-90"
            >
              ساخت حساب کاربری
              <ArrowLeft size={17} />
            </button>
          </form>

          <p className="mt-7 text-center text-sm text-muted">
            قبلاً حساب ساختی؟{" "}
            <Link
              to="/login"
              className="font-semibold text-primary hover:opacity-75"
            >
              وارد شو
            </Link>
          </p>
        </div>

        <div className="relative hidden min-h-[680px] flex-col justify-between overflow-hidden bg-[#89977c] p-12 text-white lg:flex">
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
              A BETTER WAY TO PLAN
            </p>

            <h2 className="text-4xl font-medium leading-[1.5]">
              هر تغییر بزرگی
              <br />
              با یک قدم
              <br />
              کوچک شروع می‌شه.
            </h2>

            <p className="mt-6 text-sm leading-8 text-white/75">
              برای روزهات هدف بساز، عادت‌های تازه شکل بده و مسیر پیشرفتت رو با
              کمک ELORA دنبال کن.
            </p>
          </div>

          <div className="relative border-t border-white/20 pt-5 text-xs text-white/65">
            YOUR PERSONAL SPACE
          </div>
        </div>
      </div>
    </main>
  );
}
