"use client";

import { Button } from "./ui";

export function PrintButton() {
  return (
    <Button size="sm" onClick={() => window.print()}>
      PDF로 저장
    </Button>
  );
}
