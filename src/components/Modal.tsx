import type { ReactNode } from "react";
import { useEffect } from "react";

export function Modal({
  title,
  children,
  onClose,
}: {
  title: string;
  children: ReactNode;
  onClose: () => void;
}) {
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [onClose]);

  return (
    <div className="fixed inset-0 z-50 flex items-end justify-center p-3 sm:items-center">
      <button
        aria-label="닫기"
        className="absolute inset-0 bg-slate-900/40"
        onClick={onClose}
      />
      <div className="glass relative w-full max-w-3xl rounded-3xl shadow-soft">
        <div className="flex items-center justify-between gap-3 border-b border-mina-100/80 px-5 py-4">
          <div className="min-w-0">
            <div className="truncate text-base font-extrabold text-slate-900">{title}</div>
          </div>
          <button className="btn-ghost" onClick={onClose}>
            닫기
          </button>
        </div>
        <div className="max-h-[78vh] overflow-auto p-5">{children}</div>
      </div>
    </div>
  );
}

