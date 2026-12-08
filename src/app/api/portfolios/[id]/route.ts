import { readJson, toResponse, unauthorized } from "@/lib/http";
import { deletePortfolio, getMine, updatePortfolio } from "@/lib/service";
import { getCurrentUser } from "@/lib/session";
import { getStore } from "@/lib/store";

export async function GET(_request: Request, ctx: RouteContext<"/api/portfolios/[id]">) {
  const user = await getCurrentUser();
  if (!user) return unauthorized();
  return toResponse(await getMine(await getStore(), user.id, (await ctx.params).id));
}

export async function PUT(request: Request, ctx: RouteContext<"/api/portfolios/[id]">) {
  const user = await getCurrentUser();
  if (!user) return unauthorized();
  return toResponse(await updatePortfolio(await getStore(), user.id, (await ctx.params).id, await readJson(request)));
}

export async function DELETE(_request: Request, ctx: RouteContext<"/api/portfolios/[id]">) {
  const user = await getCurrentUser();
  if (!user) return unauthorized();
  return toResponse(await deletePortfolio(await getStore(), user.id, (await ctx.params).id));
}
