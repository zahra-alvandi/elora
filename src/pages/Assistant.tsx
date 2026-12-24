import { useState, type FormEvent } from "react";
import {
  Bot,
  Send,
  Sparkles,
  Plus,
  ArrowUpRight,
  User,
  PanelRightClose,
} from "lucide-react";

type Message = {
  id: number;
  role: "user" | "assistant";
  content: string;
};

const suggestions = [
  "برنامه امروز من رو تنظیم کن",
  "برای این هفته برنامه‌ریزی کن",
  "کمکم کن روی کارهام تمرکز کنم",
  "وضعیت پیشرفت من رو تحلیل کن",
];

export default function Assistant() {
  const [messages, setMessages] = useState<Message[]>([]);
  const [input, setInput] = useState("");
  const [isTyping, setIsTyping] = useState(false);

  const handleSend = (event?: FormEvent, value?: string) => {
    event?.preventDefault();

    const content = (value ?? input).trim();
    if (!content || isTyping) return;

    const userMessage: Message = {
      id: Date.now(),
      role: "user",
      content,
    };

    setMessages((prev) => [...prev, userMessage]);
    setInput("");
    setIsTyping(true);

    // Temporary mock response. Replace with the AI API later.
    window.setTimeout(() => {
      setMessages((prev) => [
        ...prev,
        {
          id: Date.now() + 1,
          role: "assistant",
          content:
            "حتماً! برای اینکه بتونم بهتر کمکت کنم، بیایم اول اولویت‌هات رو مشخص کنیم. چه کاری در حال حاضر برات مهم‌تره؟",
        },
      ]);
      setIsTyping(false);
    }, 1000);
  };

  const startNewChat = () => {
    setMessages([]);
    setInput("");
    setIsTyping(false);
  };

  return (
    <div
      className="flex h-[calc(100dvh-7rem)] min-h-[550px] flex-col mb-14"
      dir="rtl"
    >
      {/* Header */}
      <header className="mb-6 flex shrink-0 items-center justify-between">
        <div>
          <div className="mb-2 flex items-center gap-2 text-sm text-muted-foreground">
            <Sparkles size={15} />
            <span>همراه هوشمند تو</span>
          </div>
          <h1 className="text-2xl font-semibold tracking-tight text-foreground">
            دستیار ELORA
          </h1>
        </div>

        <button
          onClick={startNewChat}
          className="flex items-center gap-2 rounded-lg border border-border px-3 py-2 text-sm text-foreground transition hover:bg-muted"
        >
          <Plus size={16} />
          <span className="hidden sm:inline">گفتگوی جدید</span>
        </button>
      </header>

      {/* Chat area */}
      <main className="flex min-h-0 flex-1 flex-col overflow-hidden rounded-lg border border-border bg-card">
        <div className="flex items-center justify-between border-b border-border px-4 py-3 sm:px-6">
          <div className="flex items-center gap-3">
            <div className="flex size-9 items-center justify-center rounded-lg bg-primary/10 text-primary">
              <Bot size={19} />
            </div>
            <div>
              <p className="text-sm font-medium text-foreground">ELORA AI</p>
              <p className="mt-0.5 flex items-center gap-1.5 text-xs text-muted-foreground">
                <span className="size-1.5 rounded-full bg-sage-500" />
                آماده گفتگو
              </p>
            </div>
          </div>

          <button
            onClick={startNewChat}
            aria-label="شروع گفتگوی جدید"
            className="rounded-lg p-2 text-muted-foreground transition hover:bg-muted sm:hidden"
          >
            <PanelRightClose size={17} />
          </button>
        </div>

        {/* Messages */}
        <div className="flex-1 overflow-y-auto px-4 py-6 sm:px-8">
          {messages.length === 0 ? (
            <div className="mx-auto flex min-h-full max-w-2xl flex-col items-center justify-center py-8 text-center">
              <div className="mb-6 flex size-16 items-center justify-center rounded-lg border border-border bg-background text-primary">
                <Sparkles size={27} strokeWidth={1.5} />
              </div>

              <p className="mb-2 text-sm font-medium text-primary">
                یک شروع تازه
              </p>

              <h2 className="text-2xl font-semibold tracking-tight text-foreground sm:text-3xl">
                امروز چطور می‌تونم کمکت کنم؟
              </h2>

              <p className="mt-3 max-w-md text-sm leading-7 text-muted-foreground">
                از برنامه‌ریزی روزانه تا مدیریت وظایف و پیدا کردن تمرکز؛ من
                اینجام تا مسیرت رو ساده‌تر کنم.
              </p>

              <div className="mt-9 grid w-full gap-2 sm:grid-cols-2">
                {suggestions.map((suggestion, index) => (
                  <button
                    key={suggestion}
                    onClick={() => handleSend(undefined, suggestion)}
                    className="group flex items-center justify-between gap-3 rounded-lg border border-border bg-background px-4 py-3 text-right text-sm text-foreground transition hover:border-primary/40 hover:bg-muted/50"
                  >
                    <span>{suggestion}</span>
                    <ArrowUpRight
                      size={16}
                      className="shrink-0 text-muted-foreground transition group-hover:text-primary"
                    />
                  </button>
                ))}
              </div>
            </div>
          ) : (
            <div className="mx-auto flex max-w-3xl flex-col gap-6">
              {messages.map((message) => (
                <div
                  key={message.id}
                  className={`flex gap-3 ${
                    message.role === "user" ? "flex-row-reverse" : ""
                  }`}
                >
                  <div
                    className={`flex size-8 shrink-0 items-center justify-center rounded-lg ${
                      message.role === "assistant"
                        ? "bg-primary/10 text-primary"
                        : "bg-secondary text-foreground"
                    }`}
                  >
                    {message.role === "assistant" ? (
                      <Bot size={17} />
                    ) : (
                      <User size={17} />
                    )}
                  </div>

                  <div
                    className={`max-w-[85%] rounded-lg px-4 py-3 text-sm leading-7 ${
                      message.role === "assistant"
                        ? "bg-muted/60 text-foreground"
                        : "bg-primary text-primary-foreground"
                    }`}
                  >
                    {message.content}
                  </div>
                </div>
              ))}

              {isTyping && (
                <div className="flex items-center gap-3">
                  <div className="flex size-8 items-center justify-center rounded-lg bg-primary/10 text-primary">
                    <Bot size={17} />
                  </div>
                  <div className="flex items-center gap-1 rounded-lg bg-muted/60 px-4 py-4">
                    <span className="size-1.5 animate-bounce rounded-full bg-muted-foreground" />
                    <span className="size-1.5 animate-bounce rounded-full bg-muted-foreground [animation-delay:150ms]" />
                    <span className="size-1.5 animate-bounce rounded-full bg-muted-foreground [animation-delay:300ms]" />
                  </div>
                </div>
              )}
            </div>
          )}
        </div>

        {/* Input */}
        <div className="border-t border-border p-3 sm:p-5">
          <form
            onSubmit={handleSend}
            className="mx-auto flex max-w-3xl items-end gap-2 rounded-lg border border-border bg-background p-2 transition focus-within:border-primary/50"
          >
            <textarea
              value={input}
              onChange={(e) => setInput(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === "Enter" && !e.shiftKey) {
                  e.preventDefault();
                  handleSend();
                }
              }}
              placeholder="هر چیزی که توی ذهنته بنویس..."
              rows={1}
              className="max-h-32 min-h-10 flex-1 resize-none bg-transparent px-3 py-2.5 text-sm text-foreground outline-none placeholder:text-muted-foreground"
            />

            <button
              type="submit"
              disabled={!input.trim() || isTyping}
              aria-label="ارسال پیام"
              className="flex size-10 shrink-0 items-center justify-center rounded-lg bg-primary text-primary-foreground transition hover:opacity-90 disabled:cursor-not-allowed disabled:opacity-40"
            >
              <Send size={17} />
            </button>
          </form>

          <p className="mt-2 text-center text-[10px] text-muted-foreground">
            پاسخ‌های دستیار در این نسخه آزمایشی هستند.
          </p>
        </div>
      </main>
    </div>
  );
}
