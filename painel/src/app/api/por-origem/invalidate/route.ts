import { z } from "zod";
import { cacheInvalidatePrefix } from "@/lib/cache";

export const dynamic = "force-dynamic";
export const runtime = "nodejs";

const schema = z.object({
  companyId: z.coerce.number().int().positive(),
});

export async function POST(req: Request) {
  const url = new URL(req.url);
  const parsed = schema.safeParse(Object.fromEntries(url.searchParams));
  if (!parsed.success) {
    return Response.json(
      { error: "Invalid query", details: parsed.error.flatten() },
      { status: 400 },
    );
  }
  const cleared = cacheInvalidatePrefix(`por-origem|${parsed.data.companyId}|`);
  return Response.json({ cleared });
}
