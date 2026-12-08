import type { ReactNode } from "react";
import { Logo } from "./ui";

export function AuthShell({
  title,
  description,
  children,
}: {
  title: string;
  description: string;
  children: ReactNode;
}) {
  return (
    <main className="flex flex-1 items-center justify-center px-5 py-16">
      <div className="w-full max-w-sm space-y-8">
        <div className="space-y-5">
          <Logo />
          <div className="space-y-1.5">
            <h1 className="text-2xl font-extrabold tracking-tight">{title}</h1>
            <p className="text-zinc-500">{description}</p>
          </div>
        </div>
        <div className="rounded-3xl bg-white p-7 shadow-card ring-1 ring-zinc-200/60">{children}</div>
      </div>
    </main>
  );
}
