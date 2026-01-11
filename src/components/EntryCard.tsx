import clsx from "clsx";
import type { DiaryEntry } from "../lib/storage";
import { formatKoreanDate } from "../lib/date";

export function EntryCard({
  entry,
  onEdit,
  onDelete,
  onToggleFavorite,
}: {
  entry: DiaryEntry;
  onEdit: () => void;
  onDelete: () => void;
  onToggleFavorite: () => void;
}) {
  const cover = entry.photos[0]?.dataUrl;

  return (
    <article className="overflow-hidden rounded-3xl border border-mina-100 bg-white/70 shadow-soft">
      <div className={clsx("grid", cover ? "sm:grid-cols-[220px_1fr]" : "sm:grid-cols-1")}>
        {cover ? (
          <div className="relative">
            <img src={cover} alt={entry.title || "미나 사진"} className="h-56 w-full object-cover sm:h-full" />
            <button
              className="absolute left-3 top-3 rounded-full bg-white/85 px-3 py-1 text-xs font-extrabold text-slate-800 shadow"
              onClick={onToggleFavorite}
              aria-pressed={entry.favorite}
              title="즐겨찾기"
            >
              {entry.favorite ? "⭐" : "☆"}
            </button>
          </div>
        ) : null}

        <div className="p-5">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="min-w-0">
              <div className="text-xs font-extrabold text-mina-700">{formatKoreanDate(entry.dateISO)}</div>
              <div className="mt-1 truncate text-base font-black text-slate-900">
                {entry.title || "제목 없는 일기"}
              </div>
            </div>
            <div className="flex gap-2">
              {!cover ? (
                <button
                  className="btn-ghost"
                  onClick={onToggleFavorite}
                  aria-pressed={entry.favorite}
                  title="즐겨찾기"
                >
                  {entry.favorite ? "⭐" : "☆"}
                </button>
              ) : null}
              <button className="btn-ghost" onClick={onEdit}>
                수정
              </button>
              <button className="btn-ghost" onClick={onDelete}>
                삭제
              </button>
            </div>
          </div>

          <div className="mt-2 flex flex-wrap gap-2">
            <span className="pill">기분: {entry.mood}</span>
            {entry.photos.length > 0 ? <span className="pill">사진 {entry.photos.length}장</span> : null}
          </div>

          {entry.tags.length > 0 ? (
            <div className="mt-2 flex flex-wrap gap-1.5">
              {entry.tags.map((t) => (
                <span key={t} className="pill">
                  #{t}
                </span>
              ))}
            </div>
          ) : null}

          {entry.content ? (
            <p className="mt-3 line-clamp-3 whitespace-pre-wrap text-sm leading-6 text-slate-700">
              {entry.content}
            </p>
          ) : (
            <p className="mt-3 text-sm text-slate-500">내용이 비어 있어요. (사진만 올린 날일 수도!)</p>
          )}

          {entry.photos.length > 1 ? (
            <div className="mt-3 grid grid-cols-4 gap-2">
              {entry.photos.slice(1, 5).map((p) => (
                <img
                  key={p.id}
                  src={p.dataUrl}
                  alt={p.filename}
                  className="h-16 w-full rounded-2xl object-cover ring-1 ring-mina-100"
                  loading="lazy"
                />
              ))}
            </div>
          ) : null}
        </div>
      </div>
    </article>
  );
}

