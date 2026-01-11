import type { Mood } from "../lib/storage";

const MOODS: (Mood | "전체")[] = ["전체", "행복", "평온", "신남", "졸림", "아쉬움"];

export function Toolbar({
  query,
  setQuery,
  onlyFavorites,
  setOnlyFavorites,
  mood,
  setMood,
  onNewEntry,
  onExport,
  onImport,
  onReset,
  counts,
}: {
  query: string;
  setQuery: (v: string) => void;
  onlyFavorites: boolean;
  setOnlyFavorites: (v: boolean) => void;
  mood: Mood | "전체";
  setMood: (v: Mood | "전체") => void;
  onNewEntry: () => void;
  onExport: () => void;
  onImport: (file: File) => void;
  onReset: () => void;
  counts: { total: number; favorites: number };
}) {
  return (
    <section className="glass rounded-3xl px-4 py-4 shadow-soft sm:px-5">
      <div className="flex flex-col gap-3">
        <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex flex-wrap items-center gap-2">
            <button className="btn-primary" onClick={onNewEntry}>
              + 오늘 일기 쓰기
            </button>
            <span className="pill">전체 {counts.total}</span>
            <span className="pill">즐겨찾기 {counts.favorites}</span>
          </div>
          <div className="flex flex-wrap gap-2">
            <button className="btn-ghost" onClick={onExport}>
              내보내기
            </button>
            <label className="btn-ghost cursor-pointer">
              가져오기
              <input
                type="file"
                accept="application/json"
                className="hidden"
                onChange={(e) => {
                  const file = e.target.files?.[0];
                  e.target.value = "";
                  if (!file) return;
                  onImport(file);
                }}
              />
            </label>
            <button className="btn-ghost" onClick={onReset}>
              초기화
            </button>
          </div>
        </div>

        <div className="grid gap-2 sm:grid-cols-[1fr_180px_180px]">
          <label className="grid gap-1">
            <div className="text-xs font-extrabold text-slate-800">검색</div>
            <input
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="제목/내용/태그 검색"
              className="w-full rounded-2xl border border-mina-100 bg-white/70 px-3 py-2 text-sm outline-none focus:border-mina-300"
            />
          </label>
          <label className="grid gap-1">
            <div className="text-xs font-extrabold text-slate-800">기분 필터</div>
            <select
              value={mood}
              onChange={(e) => setMood(e.target.value as Mood | "전체")}
              className="w-full rounded-2xl border border-mina-100 bg-white/70 px-3 py-2 text-sm outline-none focus:border-mina-300"
            >
              {MOODS.map((m) => (
                <option key={m} value={m}>
                  {m}
                </option>
              ))}
            </select>
          </label>
          <label className="grid gap-1">
            <div className="text-xs font-extrabold text-slate-800">즐겨찾기</div>
            <button
              className="btn-ghost w-full justify-between"
              onClick={() => setOnlyFavorites(!onlyFavorites)}
              aria-pressed={onlyFavorites}
            >
              <span>{onlyFavorites ? "ON" : "OFF"}</span>
              <span className="text-mina-700">{onlyFavorites ? "⭐만 보기" : "전체 보기"}</span>
            </button>
          </label>
        </div>
      </div>
    </section>
  );
}

