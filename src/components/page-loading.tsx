/** 요청마다 그려지는 화면(로그인·편집기·공개 페이지)이 준비되는 동안 보여 줄 자리. */
export function PageLoading({ label = "불러오는 중" }: { label?: string }) {
  return (
    <div className="flex flex-1 items-center justify-center py-32" role="status">
      <span className="size-6 animate-spin rounded-full border-2 border-zinc-300 border-t-brand-600" />
      <span className="sr-only">{label}</span>
    </div>
  );
}
