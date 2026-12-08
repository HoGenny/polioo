import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: { default: "Polioo · 입력만 하면 포트폴리오가 되는 곳", template: "%s · Polioo" },
  description: "내용만 채우면 템플릿을 입혀 바로 공유할 수 있는 포트폴리오 페이지를 만들어 줍니다.",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="ko" className="h-full">
      <body className="flex min-h-full flex-col">{children}</body>
    </html>
  );
}
