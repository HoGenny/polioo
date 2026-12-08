import { ButtonLink } from "@/components/ui";

export default function NotFound() {
  return (
    <main className="flex flex-1 flex-col items-center justify-center gap-4 px-5 py-24 text-center">
      <p className="text-sm font-bold text-brand-600">404</p>
      <h1 className="text-2xl font-extrabold">페이지를 찾을 수 없어요</h1>
      <p className="text-zinc-500">주소가 바뀌었거나, 아직 발행하지 않은 포트폴리오일 수 있습니다.</p>
      <ButtonLink href="/" variant="secondary" className="mt-2">
        처음으로
      </ButtonLink>
    </main>
  );
}
