import { useRef } from "react";
import { compressImageFile } from "../lib/image";
import { PawIcon, SparkleIcon } from "./Icons";

export function Hero({
  heroImageDataUrl,
  onChangeHero,
}: {
  heroImageDataUrl?: string;
  onChangeHero: (dataUrl?: string) => void;
}) {
  const inputRef = useRef<HTMLInputElement | null>(null);

  return (
    <section className="mina-dots rounded-3xl border border-mina-100 bg-white/60 shadow-soft">
      <div className="grid gap-4 p-5 sm:grid-cols-[1.2fr_0.8fr] sm:gap-6 sm:p-6">
        <div className="min-w-0">
          <div className="flex items-center gap-2 text-mina-700">
            <PawIcon className="h-6 w-6" />
            <div className="text-sm font-extrabold tracking-tight">미나 다이어리</div>
            <span className="pill ml-1">
              <SparkleIcon className="h-4 w-4" />
              귀여운 파란 컨셉
            </span>
          </div>
          <h1 className="mt-3 text-2xl font-black tracking-tight text-slate-900 sm:text-3xl">
            미나의 사진과 일상을
            <br />
            매일매일 모아두는 곳
          </h1>
          <p className="mt-3 max-w-xl text-sm leading-6 text-slate-700">
            이 사이트는 <b>주인 전용</b>이에요. 작성한 일기와 사진은 서버가 아니라{" "}
            <b>내 브라우저(기기)에 자동 저장</b>돼요. 필요하면 “내보내기/가져오기”로 백업도 할 수 있어요.
          </p>

          <div className="mt-4 flex flex-wrap gap-2">
            <button className="btn-primary" onClick={() => inputRef.current?.click()}>
              대표사진 바꾸기
            </button>
            <button className="btn-ghost" onClick={() => onChangeHero(undefined)}>
              대표사진 초기화
            </button>
            <input
              ref={inputRef}
              type="file"
              accept="image/*"
              className="hidden"
              onChange={async (e) => {
                const file = e.target.files?.[0];
                e.target.value = "";
                if (!file) return;
                const { dataUrl } = await compressImageFile(file, {
                  maxSide: 1800,
                  quality: 0.88,
                  preferType: "image/webp",
                });
                onChangeHero(dataUrl);
              }}
            />
          </div>
        </div>

        <div className="relative overflow-hidden rounded-3xl border border-mina-100 bg-gradient-to-b from-mina-100 to-white">
          {heroImageDataUrl ? (
            <img
              src={heroImageDataUrl}
              alt="미나 대표사진"
              className="h-64 w-full object-cover sm:h-full"
              loading="lazy"
            />
          ) : (
            <div className="flex h-64 flex-col items-center justify-center gap-2 p-6 text-center sm:h-full">
              <img src="/mina-hero.svg" alt="미나 기본 이미지" className="h-28 w-28" />
              <div className="text-sm font-extrabold text-mina-800">대표사진을 올려주세요</div>
              <div className="text-xs text-slate-600">
                (예: 미나의 베스트 샷, 생일 사진, 산책 사진…)
              </div>
            </div>
          )}
        </div>
      </div>
    </section>
  );
}

