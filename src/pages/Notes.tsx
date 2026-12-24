import { useEffect, useState } from "react";
import { Search, Plus, Pin, Trash2, X } from "lucide-react";

type NoteCategory = "personal" | "work" | "ideas" | "study";

type Note = {
  id: string;
  title: string;
  content: string;
  category: NoteCategory;
  pinned: boolean;
  updatedAt: string;
};

const STORAGE_KEY = "elora-notes";

const categories: { id: NoteCategory; label: string; dot: string }[] = [
  { id: "personal", label: "شخصی", dot: "bg-sky-500" },
  { id: "work", label: "کار", dot: "bg-amber-500" },
  { id: "ideas", label: "ایده‌ها", dot: "bg-violet-500" },
  { id: "study", label: "مطالعه", dot: "bg-emerald-500" },
];

function readNotes(): Note[] {
  try {
    const saved = localStorage.getItem(STORAGE_KEY);
    return saved ? JSON.parse(saved) : [];
  } catch {
    return [];
  }
}

const formatDate = (value: string) =>
  new Intl.DateTimeFormat("fa-IR", { day: "numeric", month: "short" }).format(
    new Date(value),
  );

const chip = (active: boolean) =>
  `flex shrink-0 items-center gap-2 rounded-full px-4 py-2 text-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary ${
    active
      ? "bg-primary font-bold text-primary-foreground"
      : "bg-muted text-muted-foreground"
  }`;

const emptyDraft = {
  title: "",
  content: "",
  category: "personal" as NoteCategory,
  pinned: false,
};

export default function Notes() {
  const [notes, setNotes] = useState<Note[]>(readNotes);
  const [search, setSearch] = useState("");
  const [filter, setFilter] = useState<NoteCategory | "all">("all");
  // null = editor closed, id "" = new note
  const [draft, setDraft] = useState<
    (typeof emptyDraft & { id: string }) | null
  >(null);
  const [confirmDelete, setConfirmDelete] = useState(false);

  useEffect(() => {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(notes));
  }, [notes]);

  const query = search.trim().toLowerCase();
  const visible = notes
    .filter(
      (n) =>
        (filter === "all" || n.category === filter) &&
        `${n.title}\n${n.content}`.toLowerCase().includes(query),
    )
    .sort((a, b) => b.updatedAt.localeCompare(a.updatedAt));

  const groups = [
    { label: "سنجاق‌شده", items: visible.filter((n) => n.pinned) },
    { label: "بقیه یادداشت‌ها", items: visible.filter((n) => !n.pinned) },
  ].filter((g) => g.items.length > 0);

  const openEditor = (note?: Note) => {
    setConfirmDelete(false);
    setDraft(
      note
        ? { ...note }
        : {
            ...emptyDraft,
            id: "",
            category: filter === "all" ? "personal" : filter,
          },
    );
  };

  const canSave = !!draft && !!(draft.title.trim() || draft.content.trim());

  const saveNote = () => {
    if (!draft || !canSave) return;
    const note: Note = {
      ...draft,
      id: draft.id || crypto.randomUUID(),
      title: draft.title.trim() || "بدون عنوان",
      content: draft.content.trim(),
      updatedAt: new Date().toISOString(),
    };
    setNotes((current) =>
      draft.id
        ? current.map((n) => (n.id === note.id ? note : n))
        : [note, ...current],
    );
    setDraft(null);
  };

  const deleteNote = () => {
    if (!confirmDelete) return setConfirmDelete(true);
    setNotes((current) => current.filter((n) => n.id !== draft?.id));
    setDraft(null);
  };

  return (
    <div className="mx-auto max-w-4xl space-y-6 pb-10" dir="rtl">
      <header className="flex items-center justify-between gap-4">
        <h1 className="text-3xl font-bold text-foreground">یادداشت‌ها</h1>
        <button
          onClick={() => openEditor()}
          className="flex items-center gap-2 rounded-full bg-primary px-5 py-2.5 text-sm font-medium text-primary-foreground hover:opacity-90"
        >
          <Plus size={17} />
          یادداشت جدید
        </button>
      </header>

      <div className="relative">
        <Search
          size={18}
          className="absolute right-4 top-1/2 -translate-y-1/2 text-muted-foreground"
        />
        <input
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder="جست‌وجو"
          aria-label="جست‌وجو در یادداشت‌ها"
          className="h-12 w-full rounded-full bg-muted pl-4 pr-11 text-sm text-foreground outline-none placeholder:text-muted-foreground focus:ring-2 focus:ring-primary"
        />
      </div>

      <div className="flex gap-2 overflow-x-auto p-1">
        <button
          onClick={() => setFilter("all")}
          className={chip(filter === "all")}
        >
          همه
        </button>
        {categories.map((c) => (
          <button
            key={c.id}
            onClick={() => setFilter(c.id)}
            className={chip(filter === c.id)}
          >
            <span className={`size-2 rounded-full ${c.dot}`} />
            {c.label}
          </button>
        ))}
      </div>

      {groups.map((group) => (
        <section key={group.label}>
          <h2 className="mb-3 text-sm font-bold text-muted-foreground">
            {group.label}
          </h2>
          <div className="columns-1 gap-3 sm:columns-2 lg:columns-3">
            {group.items.map((note) => {
              const cat = categories.find((c) => c.id === note.category);
              return (
                <button
                  key={note.id}
                  onClick={() => openEditor(note)}
                  className="mb-3 block w-full break-inside-avoid rounded-2xl border border-border bg-card p-4 text-right hover:border-primary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary"
                >
                  <h3 className="truncate font-bold text-foreground">
                    {note.title}
                  </h3>
                  {note.content && (
                    <p className="mt-2 line-clamp-6 whitespace-pre-wrap text-sm leading-7 text-muted-foreground">
                      {note.content}
                    </p>
                  )}
                  <span className="mt-4 flex items-center gap-2 text-xs text-muted-foreground">
                    <span className={`size-2 rounded-full ${cat?.dot}`} />
                    <span className="flex-1">{cat?.label}</span>
                    {formatDate(note.updatedAt)}
                  </span>
                </button>
              );
            })}
          </div>
        </section>
      ))}

      {groups.length === 0 && (
        <p className="py-16 text-center text-sm text-muted-foreground">
          {notes.length === 0
            ? "هنوز یادداشتی نداری. با «یادداشت جدید» اولی رو بنویس."
            : "یادداشتی پیدا نشد. جست‌وجو یا دسته‌بندی رو تغییر بده."}
        </p>
      )}

      {/* Editor: full screen on phones, above the bottom navigation */}
      {draft && (
        <div className="fixed inset-0 z-[90] flex items-center justify-center bg-black/50 sm:p-4">
          <div
            role="dialog"
            aria-modal="true"
            aria-label={draft.id ? "ویرایش یادداشت" : "یادداشت جدید"}
            onKeyDown={(e) => e.key === "Escape" && setDraft(null)}
            className="flex h-full w-full max-w-2xl flex-col bg-background sm:h-[80dvh] sm:rounded-2xl sm:border sm:border-border"
          >
            <div className="flex items-center gap-2 border-b border-border p-3">
              <button
                onClick={() => setDraft(null)}
                aria-label="بستن"
                className="rounded-full p-2 text-muted-foreground hover:bg-muted"
              >
                <X size={20} />
              </button>
              <span className="flex-1" />
              <button
                onClick={() => setDraft({ ...draft, pinned: !draft.pinned })}
                aria-label="سنجاق"
                aria-pressed={draft.pinned}
                className={`rounded-full p-2 ${draft.pinned ? "bg-primary/15 text-primary" : "text-muted-foreground hover:bg-muted"}`}
              >
                <Pin size={19} />
              </button>
              {draft.id && (
                <button
                  onClick={deleteNote}
                  aria-label="حذف"
                  className="flex items-center gap-2 rounded-full p-2 text-sm text-destructive hover:bg-muted"
                >
                  <Trash2 size={19} />
                  {confirmDelete && "دوباره بزن تا حذف بشه"}
                </button>
              )}
              <button
                onClick={saveNote}
                disabled={!canSave}
                className="rounded-full bg-primary px-5 py-2 text-sm font-bold text-primary-foreground disabled:opacity-40"
              >
                ذخیره
              </button>
            </div>

            <div className="flex gap-2 overflow-x-auto p-4">
              {categories.map((c) => (
                <button
                  key={c.id}
                  onClick={() => setDraft({ ...draft, category: c.id })}
                  className={chip(draft.category === c.id)}
                >
                  <span className={`size-2 rounded-full ${c.dot}`} />
                  {c.label}
                </button>
              ))}
            </div>

            <input
              autoFocus
              value={draft.title}
              onChange={(e) => setDraft({ ...draft, title: e.target.value })}
              placeholder="عنوان"
              className="bg-transparent px-5 py-2 text-xl font-bold text-foreground outline-none placeholder:text-muted-foreground"
            />
            <textarea
              value={draft.content}
              onChange={(e) => setDraft({ ...draft, content: e.target.value })}
              placeholder="از اینجا شروع کن..."
              className="min-h-0 flex-1 resize-none bg-transparent px-5 py-3 text-base leading-8 text-foreground outline-none placeholder:text-muted-foreground"
            />
          </div>
        </div>
      )}
    </div>
  );
}
