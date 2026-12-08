"use client";

import { useState, type KeyboardEvent } from "react";
import { Button, cx } from "../ui";

/** Enter나 쉼표로 항목을 넣고, ×로 빼는 입력칸. 기술 스택과 태그에 쓴다. */
export function ChipInput({
  id,
  value,
  onChange,
  max,
  placeholder,
}: {
  id?: string;
  value: string[];
  onChange: (next: string[]) => void;
  max: number;
  placeholder?: string;
}) {
  const [draft, setDraft] = useState("");

  const commit = () => {
    const items = draft
      .split(",")
      .map((s) => s.trim())
      .filter(Boolean);
    if (!items.length) return;
    const next = [...value];
    for (const it of items) if (!next.includes(it) && next.length < max) next.push(it);
    onChange(next);
    setDraft("");
  };

  const onKeyDown = (e: KeyboardEvent<HTMLInputElement>) => {
    if (e.nativeEvent.isComposing) return; // 한글 조합 중 Enter는 무시
    if (e.key === "Enter" || e.key === ",") {
      e.preventDefault();
      commit();
    } else if (e.key === "Backspace" && !draft && value.length) {
      onChange(value.slice(0, -1));
    }
  };

  return (
    <div className="flex min-h-11 flex-wrap items-center gap-1.5 rounded-xl bg-white px-2 py-1.5 ring-1 ring-zinc-200 ring-inset focus-within:ring-2 focus-within:ring-brand-500">
      {value.map((v) => (
        <span
          key={v}
          className="inline-flex items-center gap-1 rounded-lg bg-zinc-100 py-1 pr-1 pl-2.5 text-sm font-medium"
        >
          {v}
          <button
            type="button"
            aria-label={`${v} 빼기`}
            className="grid size-5 place-items-center rounded-md text-zinc-400 hover:bg-zinc-200 hover:text-zinc-700"
            onClick={() => onChange(value.filter((x) => x !== v))}
          >
            ×
          </button>
        </span>
      ))}
      <input
        id={id}
        value={draft}
        onChange={(e) => setDraft(e.target.value)}
        onKeyDown={onKeyDown}
        onBlur={commit}
        disabled={value.length >= max}
        placeholder={value.length >= max ? `최대 ${max}개` : placeholder}
        className="h-8 min-w-32 flex-1 bg-transparent px-1.5 text-[15px] placeholder:text-zinc-400 focus:outline-none"
      />
    </div>
  );
}

/** 프로젝트·활동처럼 여러 개를 쌓는 항목의 카드. 순서 바꾸기와 삭제 버튼을 붙인다. */
export function ItemCard({
  index,
  count,
  label,
  onMove,
  onRemove,
  invalid,
  children,
}: {
  index: number;
  count: number;
  label: string;
  onMove: (to: number) => void;
  onRemove: () => void;
  invalid?: boolean;
  children: React.ReactNode;
}) {
  return (
    <div className={cx("space-y-4 rounded-2xl bg-white p-5 ring-1", invalid ? "ring-rose-300" : "ring-zinc-200")}>
      <div className="flex items-center justify-between">
        <p className="text-sm font-bold text-zinc-500">
          {label} {index + 1}
        </p>
        <div className="flex gap-1">
          <Button variant="ghost" size="sm" aria-label="위로" disabled={index === 0} onClick={() => onMove(index - 1)}>
            ↑
          </Button>
          <Button
            variant="ghost"
            size="sm"
            aria-label="아래로"
            disabled={index === count - 1}
            onClick={() => onMove(index + 1)}
          >
            ↓
          </Button>
          <Button
            variant="ghost"
            size="sm"
            className="text-rose-600 hover:bg-rose-50 hover:text-rose-700"
            onClick={onRemove}
          >
            삭제
          </Button>
        </div>
      </div>
      {children}
    </div>
  );
}

export function move<T>(list: T[], from: number, to: number) {
  const next = [...list];
  const [it] = next.splice(from, 1);
  next.splice(to, 0, it);
  return next;
}
