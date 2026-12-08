"use client";

import dynamic from "next/dynamic";
import type { ComponentProps } from "react";
import type { Editor } from "./editor";

// 편집기는 브라우저 저장소(초안)를 처음부터 읽어야 해서 서버에서 미리 그리지 않는다.
const EditorClient = dynamic(() => import("./editor").then((m) => m.Editor), {
  ssr: false,
  loading: () => (
    <div className="flex h-dvh items-center justify-center bg-zinc-100 text-sm text-zinc-400">편집기를 여는 중…</div>
  ),
});

export function EditorLoader(props: ComponentProps<typeof Editor>) {
  return <EditorClient {...props} />;
}
