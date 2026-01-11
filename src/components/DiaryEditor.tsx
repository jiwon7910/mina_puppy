import { useMemo, useRef, useState } from "react";
import clsx from "clsx";
import type { DiaryEntry, DiaryPhoto, Mood } from "../lib/storage";
import { compressImageFile } from "../lib/image";
import { uid } from "../lib/id";
import { todayISO } from "../lib/date";
import { Modal } from "./Modal";

const MOODS: Mood[] = ["행복", "평온", "신남", "졸림", "아쉬움"];

function parseTags(raw: string): string[] {
  const tags = raw
    .split(/[,\n]/g)
    .map((t) => t.trim())
    .filter(Boolean)
    .map((t) => (t.startsWith("#") ? t.slice(1) : t))
    .filter(Boolean);
  return Array.from(new Set(tags)).slice(0, 12);
}

export function DiaryEditor({
  initial,
  onSave,
  onClose,
}: {
  initial?: DiaryEntry;
  onSave: (entry: DiaryEntry) => void;
  onClose: () => void;
}) {
  const isEdit = Boolean(initial);
  const fileRef = useRef<HTMLInputElement | null>(null);

  const [dateISO, setDateISO] = useState<string>(initial?.dateISO ?? todayISO());
  const [title, setTitle] = useState<string>(initial?.title ?? "");
  const [mood, setMood] = useState<Mood>(initial?.mood ?? "행복");
  const [content, setContent] = useState<string>(initial?.content ?? "");
  const [tagsRaw, setTagsRaw] = useState<string>((initial?.tags ?? []).map((t) => `#${t}`).join(", "));
  const [photos, setPhotos] = useState<DiaryPhoto[]>(initial?.photos ?? []);
  const [favorite, setFavorite] = useState<boolean>(initial?.favorite ?? false);
  const [busy, setBusy] = useState(false);
  const tags = useMemo(() => parseTags(tagsRaw), [tagsRaw]);

  async function addFiles(files: FileList | null) {
    if (!files || files.length === 0) return;
    setBusy(true);
    try {
      const next: DiaryPhoto[] = [];
      for (const f of Array.from(files)) {
        const { dataUrl, filename } = await compressImageFile(f, {
          maxSide: 1600,
          quality: 0.86,
          preferType: "image/webp",
        });
        next.push({
          id: uid("photo"),
          filename,
          dataUrl,
          createdAt: Date.now(),
        });
      }
      setPhotos((p) => [...next, ...p].slice(0, 30));
    } finally {
      setBusy(false);
    }
  }

  function canSave() {
    return title.trim().length > 0 || content.trim().length > 0 || photos.length > 0;
  }

  return (
    <Modal title={isEdit ? "일기 수정" : "오늘의 미나 일기"} onClose={onClose}>
      <div className="grid gap-4">
        <div className="grid gap-3 sm:grid-cols-2">
          <label className="grid gap-1">
            <div className="text-xs font-extrabold text-slate-800">날짜</div>
            <input
              type="date"
              value={dateISO}
              onChange={(e) => setDateISO(e.target.value)}
              className="w-full rounded-2xl border border-mina-100 bg-white/70 px-3 py-2 text-sm outline-none focus:border-mina-300"
            />
          </label>
          <label className="grid gap-1">
            <div className="text-xs font-extrabold text-slate-800">오늘 기분</div>
            <select
              value={mood}
              onChange={(e) => setMood(e.target.value as Mood)}
              className="w-full rounded-2xl border border-mina-100 bg-white/70 px-3 py-2 text-sm outline-none focus:border-mina-300"
            >
              {MOODS.map((m) => (
                <option key={m} value={m}>
                  {m}
                </option>
              ))}
            </select>
          </label>
        </div>

        <label className="grid gap-1">
          <div className="text-xs font-extrabold text-slate-800">제목</div>
          <input
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            placeholder="예: 미나랑 공원 산책!"
            className="w-full rounded-2xl border border-mina-100 bg-white/70 px-3 py-2 text-sm outline-none focus:border-mina-300"
          />
        </label>

        <label className="grid gap-1">
          <div className="text-xs font-extrabold text-slate-800">태그 (쉼표로 구분)</div>
          <input
            value={tagsRaw}
            onChange={(e) => setTagsRaw(e.target.value)}
            placeholder="#산책, #간식, #미용"
            className="w-full rounded-2xl border border-mina-100 bg-white/70 px-3 py-2 text-sm outline-none focus:border-mina-300"
          />
          <div className="flex flex-wrap gap-1.5">
            {tags.map((t) => (
              <span key={t} className="pill">
                #{t}
              </span>
            ))}
          </div>
        </label>

        <label className="grid gap-1">
          <div className="text-xs font-extrabold text-slate-800">오늘의 일과</div>
          <textarea
            value={content}
            onChange={(e) => setContent(e.target.value)}
            placeholder="예: 아침에 간식 먹고, 오후에 산책하고, 저녁엔 졸려서 코~"
            rows={6}
            className="w-full resize-none rounded-2xl border border-mina-100 bg-white/70 px-3 py-2 text-sm outline-none focus:border-mina-300"
          />
        </label>

        <div className="grid gap-2">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="text-xs font-extrabold text-slate-800">사진</div>
            <div className="flex flex-wrap gap-2">
              <button className="btn-primary" onClick={() => fileRef.current?.click()} disabled={busy}>
                사진 올리기
              </button>
              <button
                className="btn-ghost"
                onClick={() => setFavorite((v) => !v)}
                aria-pressed={favorite}
              >
                {favorite ? "⭐ 즐겨찾기" : "☆ 즐겨찾기"}
              </button>
              <input
                ref={fileRef}
                type="file"
                accept="image/*"
                multiple
                className="hidden"
                onChange={async (e) => {
                  const files = e.target.files;
                  e.target.value = "";
                  await addFiles(files);
                }}
              />
            </div>
          </div>

          {photos.length === 0 ? (
            <div className="rounded-2xl border border-dashed border-mina-200 bg-white/50 p-4 text-center text-xs text-slate-600">
              사진을 추가하면 아래에 미리보기가 보여요.
            </div>
          ) : (
            <div className="grid gap-2 sm:grid-cols-2 lg:grid-cols-3">
              {photos.map((p) => (
                <div
                  key={p.id}
                  className="group relative overflow-hidden rounded-3xl border border-mina-100 bg-white shadow-soft"
                >
                  <img src={p.dataUrl} alt={p.filename} className="h-44 w-full object-cover" loading="lazy" />
                  <button
                    className={clsx(
                      "absolute right-2 top-2 rounded-full bg-white/85 px-3 py-1 text-xs font-extrabold text-slate-800 shadow",
                      "opacity-100 sm:opacity-0 sm:group-hover:opacity-100 transition"
                    )}
                    onClick={() => setPhotos((arr) => arr.filter((x) => x.id !== p.id))}
                  >
                    삭제
                  </button>
                </div>
              ))}
            </div>
          )}
        </div>

        <div className="flex flex-col-reverse gap-2 sm:flex-row sm:justify-end">
          <button className="btn-ghost" onClick={onClose}>
            취소
          </button>
          <button
            className="btn-primary"
            disabled={!canSave() || busy}
            onClick={() => {
              const now = Date.now();
              const entry: DiaryEntry = {
                id: initial?.id ?? uid("entry"),
                dateISO,
                title: title.trim(),
                content: content.trim(),
                mood,
                tags,
                photos,
                favorite,
                createdAt: initial?.createdAt ?? now,
                updatedAt: now,
              };
              onSave(entry);
            }}
          >
            {isEdit ? "수정 저장" : "저장"}
          </button>
        </div>
      </div>
    </Modal>
  );
}

