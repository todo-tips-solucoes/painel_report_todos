import { pgrstGetAllPaginated } from "./pgrst";
import { cacheGet, cacheSet } from "./cache";
import { brtStartOfDay, brtEndOfDayExclusive } from "./brt";
import type { PorOrigemQuery, PorOrigemRow } from "@/schemas/por-origem";

type ContactWithEmbedded = {
  id: number;
  name: string | null;
  number: string | null;
  createdAt: string;
  companyId: number;
  Tickets: Array<{
    companyId: number;
    TicketTags: Array<{
      Tags: { id: number; name: string } | null;
    }>;
  }>;
};

const CONTACT_SELECT =
  "id,name,number,createdAt,companyId," +
  "Tickets(companyId,TicketTags(Tags(id,name)))";

const RESPONSE_CACHE_TTL_MS = 5 * 60_000;

type CachedResult = { rows: PorOrigemRow[]; totalContatos: number };

function cacheKey(q: PorOrigemQuery): string {
  return ["por-origem", q.companyId, q.from, q.to].join("|");
}

function buildContactsPath(q: PorOrigemQuery): string {
  const parts: string[] = [
    `companyId=eq.${q.companyId}`,
    `createdAt=gte.${brtStartOfDay(q.from)}`,
    `createdAt=lt.${brtEndOfDayExclusive(q.to)}`,
    // Filtra dentro do embed sem excluir contatos sem tag CRM (left join).
    // Garante que só tags com tagType=CRM cheguem ao app.
    `Tickets.TicketTags.Tags.tagType=eq.CRM`,
  ];
  return (
    `/Contacts?${parts.join("&")}` +
    `&select=${encodeURIComponent(CONTACT_SELECT)}` +
    `&order=createdAt.asc`
  );
}

function rowFromContact(c: ContactWithEmbedded): PorOrigemRow {
  const crmSet = new Set<string>();
  for (const t of c.Tickets || []) {
    if (t.companyId !== c.companyId) continue;
    for (const tt of t.TicketTags || []) {
      const tag = tt.Tags;
      if (!tag) continue;
      crmSet.add(tag.name);
    }
  }
  return {
    contactId: c.id,
    name: c.name,
    number: c.number,
    createdAt: c.createdAt,
    tags_crm: [...crmSet].sort(),
  };
}

export async function fetchPorOrigemAll(q: PorOrigemQuery): Promise<CachedResult> {
  const key = cacheKey(q);
  const cached = cacheGet<CachedResult>(key);
  if (cached) return cached;

  const t0 = Date.now();
  const path = buildContactsPath(q);
  const { data, total } = await pgrstGetAllPaginated<ContactWithEmbedded>(
    path,
    1000,
    6,
  );
  const t1 = Date.now();

  const rows: PorOrigemRow[] = data.map(rowFromContact);
  const t2 = Date.now();

  console.log(
    `[por-origem] co=${q.companyId} from=${q.from} to=${q.to}` +
      ` | fetch=${t1 - t0}ms map=${t2 - t1}ms total=${t2 - t0}ms` +
      ` | raw=${data.length} contactsTotal=${total}`,
  );

  const result: CachedResult = { rows, totalContatos: total };
  cacheSet(key, result, RESPONSE_CACHE_TTL_MS);
  return result;
}

export function summarize(rows: PorOrigemRow[], totalContatos: number) {
  const comCRM = rows.filter((r) => r.tags_crm.length > 0).length;
  const semClassificacao = rows.filter((r) => r.tags_crm.length === 0).length;

  const crmCount = new Map<string, number>();
  for (const r of rows) {
    for (const c of r.tags_crm) crmCount.set(c, (crmCount.get(c) || 0) + 1);
  }
  const topCRM = [...crmCount.entries()]
    .map(([nome, total]) => ({ nome, total }))
    .sort((a, b) => b.total - a.total)
    .slice(0, 10);

  return { totalContatos, comCRM, semClassificacao, topCRM };
}

// re-export type for routes
export type { CachedResult };
