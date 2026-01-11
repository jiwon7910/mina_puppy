import { del, get, set } from "idb-keyval";

export type Mood = "행복" | "평온" | "신남" | "졸림" | "아쉬움";

export type DiaryPhoto = {
  id: string;
  filename: string;
  dataUrl: string; // resized + compressed
  createdAt: number;
};

export type DiaryEntry = {
  id: string;
  dateISO: string; // yyyy-MM-dd
  title: string;
  content: string;
  mood: Mood;
  tags: string[];
  photos: DiaryPhoto[];
  favorite: boolean;
  createdAt: number;
  updatedAt: number;
};

export type MinaDiaryDbV1 = {
  version: 1;
  heroImageDataUrl?: string;
  entries: DiaryEntry[];
};

const DB_KEY = "mina-diary:v1";

export async function loadDb(): Promise<MinaDiaryDbV1> {
  const raw = await get<MinaDiaryDbV1 | undefined>(DB_KEY);
  if (!raw || raw.version !== 1) {
    return { version: 1, entries: [] };
  }
  return raw;
}

export async function saveDb(db: MinaDiaryDbV1): Promise<void> {
  await set(DB_KEY, db);
}

export async function resetDb(): Promise<void> {
  await del(DB_KEY);
}

