import { readJson, toResponse, unauthorized } from "@/lib/http";
import { createPortfolio, listMine } from "@/lib/service";
import { getCurrentUser } from "@/lib/session";
import { getStore } from "@/lib/store";

export async function GET() {
  const user = await getCurrentUser();
  if (!user) return unauthorized();
  return toResponse(await listMine(await getStore(), user.id));
}

export async function POST(request: Request) {
  const user = await getCurrentUser();
  if (!user) return unauthorized();
  return toResponse(await createPortfolio(await getStore(), user, await readJson(request)));
}
