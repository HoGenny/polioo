"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { Button } from "./ui";

export function DeleteButton({ id, title }: { id: string; title: string }) {
  const router = useRouter();
  const [pending, setPending] = useState(false);
  return (
    <Button
      size="sm"
      variant="ghost"
      className="ml-auto text-rose-600 hover:bg-rose-50 hover:text-rose-700"
      disabled={pending}
      onClick={async () => {
        if (!confirm(`'${title}'을(를) 삭제할까요? 되돌릴 수 없습니다.`)) return;
        setPending(true);
        const res = await fetch(`/api/portfolios/${id}`, { method: "DELETE" });
        setPending(false);
        if (res.ok) router.refresh();
        else alert("삭제하지 못했습니다. 잠시 후 다시 시도해 주세요.");
      }}
    >
      삭제
    </Button>
  );
}

export function CopyLinkButton({ path }: { path: string }) {
  const [copied, setCopied] = useState(false);
  return (
    <Button
      size="sm"
      variant="secondary"
      onClick={async () => {
        await navigator.clipboard.writeText(new URL(path, window.location.origin).toString());
        setCopied(true);
        setTimeout(() => setCopied(false), 1500);
      }}
    >
      {copied ? "복사됨" : "링크 복사"}
    </Button>
  );
}
