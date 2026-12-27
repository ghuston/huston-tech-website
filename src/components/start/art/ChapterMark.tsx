/** The drawn mark of each chapter, turned once when the chapter closes. */
import type { ReactNode } from "react";

const marks: Record<number, ReactNode> = {
  1: (
    <>
      <path d="M22 46v30h56V46M16 36l8-16h52l8 16q-8.5 10-17 0q-8.5 10-17 0q-8.5 10-17 0q-8.5 10-17 0z" />
      <path d="M42 76V58h16v18" />
    </>
  ),
  2: (
    <>
      <path d="M50 18a32 32 0 1 0 0 64c8 0 8-6 6-10s0-10 8-10h8c6 0 10-5 10-12C82 33 68 18 50 18z" />
      <circle cx="34" cy="44" r="5" data-fill />
      <circle cx="50" cy="33" r="5" />
      <circle cx="66" cy="42" r="5" />
      <circle cx="35" cy="62" r="5" />
    </>
  ),
  3: (
    <>
      <path d="M16 22h60v50H16zM16 34h60" />
      <path d="M58 58c4-6 10-9 16-9s12 3 16 9c-4 6-10 9-16 9s-12-3-16-9z" />
      <circle cx="74" cy="58" r="4" data-fill />
    </>
  ),
  4: (
    <>
      <circle cx="44" cy="44" r="24" />
      <path d="M62 62l20 20" />
      <path d="M44 33c-6 0-10 4-10 9 0 7 10 15 10 15s10-8 10-15c0-5-4-9-10-9z" />
      <circle cx="44" cy="42" r="3" data-fill />
    </>
  ),
  5: (
    <>
      <path d="M18 38l32-14 32 14v36L50 88 18 74zM18 38l32 14 32-14M50 52v36" />
      <circle cx="50" cy="14" r="5" data-fill />
      <path d="M34 31l32 14" />
    </>
  ),
};

export function ChapterMark({ chapter }: { chapter: number }) {
  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 100 100"
      className="size-full fill-none stroke-green stroke-[3] [stroke-linecap:round] [stroke-linejoin:round] [&_[data-fill]]:fill-rust [&_[data-fill]]:stroke-none"
    >
      {marks[chapter]}
    </svg>
  );
}
