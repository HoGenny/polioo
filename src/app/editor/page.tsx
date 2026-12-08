import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { EditorLoader } from "@/components/editor/editor-loader";
import { getMine } from "@/lib/service";
import { getCurrentUser } from "@/lib/session";
import { getStore } from "@/lib/store";
import type { Portfolio } from "@/lib/portfolio";

export const metadata: Metadata = { title: "편집기" };

export default async function EditorPage({ searchParams }: PageProps<"/editor">) {
  const { id, sample } = await searchParams;
  const user = await getCurrentUser();

  let initial = null;
  if (typeof id === "string") {
    if (!user) notFound();
    const r = await getMine(await getStore(), user.id, id);
    if (r.status !== 200) notFound();
    const p = (r.body as { portfolio: Portfolio }).portfolio;
    initial = {
      id: p.id,
      slug: p.slug,
      input: { title: p.title, templateId: p.templateId, accent: p.accent, published: p.published, content: p.content },
    };
  }

  return (
    <EditorLoader
      key={initial?.id ?? "new"}
      user={user ? { username: user.username, name: user.name } : null}
      initial={initial}
      sample={sample === "1"}
    />
  );
}
