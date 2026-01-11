import { useEffect, useMemo, useState } from "react";
import { Hero } from "./components/Hero";
import { DiaryEditor } from "./components/DiaryEditor";
import { EntryCard } from "./components/EntryCard";
import { Toolbar } from "./components/Toolbar";
import type { DiaryEntry, MinaDiaryDbV1, Mood } from "./lib/storage";
import { loadDb, resetDb, saveDb } from "./lib/storage";

function downloadJson(filename: string, data: unknown) {
  const blob = new Blob([JSON.stringify(data, null, 2)], { type: "application/json" });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = filename;
  a.click();
  URL.revokeObjectURL(url);
}

async function readJsonFile(file: File): Promise<unknown> {
  const text = await file.text();
  return JSON.parse(text);
}

function normalizeDb(raw: unknown): MinaDiaryDbV1 | null {
  if (!raw || typeof raw !== "object") return null;
  const obj = raw as Partial<MinaDiaryDbV1>;
  if (obj.version !== 1 || !Array.isArray(obj.entries)) return null;
  return {
    version: 1,
    heroImageDataUrl: typeof obj.heroImageDataUrl === "string" ? obj.heroImageDataUrl : undefined,
    entries: obj.entries.filter(Boolean) as DiaryEntry[],
  };
}

function includesQuery(entry: DiaryEntry, q: string): boolean {
  const norm = q.trim().toLowerCase();
  if (!norm) return true;
  const hay = [
    entry.title ?? "",
    entry.content ?? "",
    entry.mood ?? "",
    ...(entry.tags ?? []),
    entry.dateISO ?? "",
  ]
    .join(" ")
    .toLowerCase();
  return hay.includes(norm);
}

export default function App() {
  const [db, setDb] = useState<MinaDiaryDbV1 | null>(null);
  const [editor, setEditor] = useState<{ open: boolean; entry?: DiaryEntry }>({ open: false });
  const [query, setQuery] = useState("");
  const [onlyFavorites, setOnlyFavorites] = useState(false);
  const [mood, setMood] = useState<Mood | "전체">("전체");

  useEffect(() => {
    loadDb().then(setDb).catch(() => setDb({ version: 1, entries: [] }));
  }, []);

  useEffect(() => {
    if (!db) return;
    saveDb(db).catch(() => {
      // ignore
    });
  }, [db]);

  const sortedEntries = useMemo(() => {
    const items = [...(db?.entries ?? [])];
    items.sort((a, b) => {
      if (a.dateISO !== b.dateISO) return a.dateISO < b.dateISO ? 1 : -1;
      return (b.updatedAt ?? 0) - (a.updatedAt ?? 0);
    });
    return items;
  }, [db?.entries]);

  const filtered = useMemo(() => {
    return sortedEntries.filter((e) => {
      if (onlyFavorites && !e.favorite) return false;
      if (mood !== "전체" && e.mood !== mood) return false;
      if (!includesQuery(e, query)) return false;
      return true;
    });
  }, [sortedEntries, onlyFavorites, mood, query]);

  const counts = useMemo(
    () => ({
      total: db?.entries.length ?? 0,
      favorites: (db?.entries ?? []).filter((e) => e.favorite).length,
    }),
    [db?.entries]
  );

  if (!db) {
    return (
      <div className="mx-auto max-w-5xl p-6">
        <div className="glass rounded-3xl p-6 text-center text-sm font-extrabold text-mina-800 shadow-soft">
          미나 다이어리 불러오는 중…
        </div>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-5xl p-4 sm:p-6">
      <div className="grid gap-4 sm:gap-5">
        <Hero
          heroImageDataUrl={db.heroImageDataUrl}
          onChangeHero={(dataUrl) => setDb((prev) => ({ ...(prev ?? db), heroImageDataUrl: dataUrl }))}
        />

        <Toolbar
          query={query}
          setQuery={setQuery}
          onlyFavorites={onlyFavorites}
          setOnlyFavorites={setOnlyFavorites}
          mood={mood}
          setMood={setMood}
          counts={counts}
          onNewEntry={() => setEditor({ open: true })}
          onExport={() => {
            const filename = `mina-diary_backup_${new Date().toISOString().slice(0, 10)}.json`;
            downloadJson(filename, db);
          }}
          onImport={async (file) => {
            try {
              const raw = await readJsonFile(file);
              const next = normalizeDb(raw);
              if (!next) {
                alert("가져오기 실패: 파일 형식이 달라요. (mina-diary 백업 JSON인지 확인해주세요)");
                return;
              }
              setDb(next);
              alert("가져오기 완료! 🎉");
            } catch {
              alert("가져오기 실패: JSON 파일을 읽지 못했어요.");
            }
          }}
          onReset={async () => {
            if (!confirm("정말 초기화할까요?\n이 브라우저에 저장된 대표사진/일기가 모두 삭제돼요.")) return;
            await resetDb();
            setDb({ version: 1, entries: [] });
          }}
        />

        <section className="grid gap-3">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h2 className="text-base font-black text-slate-900">일기장</h2>
            <div className="text-xs font-semibold text-slate-600">
              팁: 사진은 자동으로 <b>용량 줄여서</b> 저장돼요.
            </div>
          </div>

          {filtered.length === 0 ? (
            <div className="glass rounded-3xl p-6 text-center">
              <div className="text-sm font-extrabold text-slate-900">아직 기록이 없어요</div>
              <div className="mt-1 text-xs text-slate-600">“오늘 일기 쓰기”로 미나의 하루를 저장해보세요.</div>
            </div>
          ) : (
            <div className="grid gap-4">
              {filtered.map((entry) => (
                <EntryCard
                  key={entry.id}
                  entry={entry}
                  onEdit={() => setEditor({ open: true, entry })}
                  onToggleFavorite={() =>
                    setDb((prev) => {
                      if (!prev) return prev;
                      return {
                        ...prev,
                        entries: prev.entries.map((e) =>
                          e.id === entry.id ? { ...e, favorite: !e.favorite, updatedAt: Date.now() } : e
                        ),
                      };
                    })
                  }
                  onDelete={() => {
                    if (!confirm("이 일기를 삭제할까요?")) return;
                    setDb((prev) => {
                      if (!prev) return prev;
                      return { ...prev, entries: prev.entries.filter((e) => e.id !== entry.id) };
                    });
                  }}
                />
              ))}
            </div>
          )}
        </section>

        <footer className="pb-8 pt-2 text-center text-xs text-slate-500">
          미나 다이어리 · 데이터는 이 기기에 저장돼요 (IndexedDB)
        </footer>
      </div>

      {editor.open ? (
        <DiaryEditor
          initial={editor.entry}
          onClose={() => setEditor({ open: false })}
          onSave={(entry) => {
            setDb((prev) => {
              if (!prev) return prev;
              const exists = prev.entries.some((e) => e.id === entry.id);
              return {
                ...prev,
                entries: exists ? prev.entries.map((e) => (e.id === entry.id ? entry : e)) : [entry, ...prev.entries],
              };
            });
            setEditor({ open: false });
          }}
        />
      ) : null}
    </div>
  );
}

