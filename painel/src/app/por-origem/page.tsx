"use client";

import * as React from "react";
import { useQuery, useQueryClient, keepPreviousData } from "@tanstack/react-query";
import { useIframeParams } from "@/components/iframe-context";
import { PorOrigemFilters, type PorOrigemFilters as Filters } from "@/components/por-origem/filters";
import { SummaryCards } from "@/components/por-origem/summary-cards";
import { PorOrigemTable } from "@/components/por-origem/data-table";
import {
  FreshnessIndicator,
  useFreshnessClock,
  STALE_THRESHOLD_MS,
} from "@/components/freshness-indicator";
import {
  ReportErrorState,
  parseFetchError,
} from "@/components/report-error-state";
import { Button } from "@/components/ui/button";
import { DatabaseZap } from "lucide-react";
import { useCompany, companyLabel } from "@/components/use-company";
import { defaultRange } from "@/lib/date-presets";
import type { PorOrigemResponse } from "@/schemas/por-origem";

function buildQs(params: Record<string, string | number | undefined>): string {
  const sp = new URLSearchParams();
  for (const [k, v] of Object.entries(params)) {
    if (v == null || v === "") continue;
    sp.set(k, String(v));
  }
  return sp.toString();
}

export default function PorOrigemPage() {
  const { companyId } = useIframeParams();
  const queryClient = useQueryClient();
  const [filters, setFilters] = React.useState<Filters>(() => {
    const { from, to } = defaultRange();
    return { from, to };
  });
  const { data: company } = useCompany(companyId);
  const label = companyLabel(company, companyId);
  const [page, setPage] = React.useState(1);
  const pageSize = 50;

  React.useEffect(() => {
    setPage(1);
  }, [filters.from, filters.to]);

  const qs = buildQs({
    companyId,
    from: filters.from,
    to: filters.to,
    page,
    pageSize,
  });

  const query = useQuery<PorOrigemResponse>({
    queryKey: ["por-origem", qs],
    queryFn: async () => {
      const r = await fetch(`/api/por-origem?${qs}`);
      if (!r.ok) {
        const t = await r.text();
        throw new Error(`Falha ${r.status}: ${t.slice(0, 200)}`);
      }
      return r.json();
    },
    placeholderData: keepPreviousData,
    staleTime: STALE_THRESHOLD_MS,
  });
  const { data, isLoading, isError, error, isFetching, dataUpdatedAt } = query;

  const checkStale = useFreshnessClock();
  const isStale = checkStale(dataUpdatedAt);

  const handleRefresh = React.useCallback(() => {
    void queryClient.invalidateQueries({ queryKey: ["por-origem"] });
  }, [queryClient]);

  const [isClearingCache, setIsClearingCache] = React.useState(false);
  const handleClearCache = React.useCallback(async () => {
    if (!companyId) return;
    setIsClearingCache(true);
    try {
      await fetch(`/api/por-origem/invalidate?companyId=${companyId}`, {
        method: "POST",
      });
      await queryClient.invalidateQueries({ queryKey: ["por-origem"] });
    } finally {
      setIsClearingCache(false);
    }
  }, [companyId, queryClient]);

  const exportTo = (format: "xlsx" | "csv") => {
    const exportQs = buildQs({
      companyId,
      from: filters.from,
      to: filters.to,
      format,
    });
    window.open(`/api/por-origem/export?${exportQs}`, "_blank");
  };

  // Mostra erro só quando não há dado nenhum em mãos.
  // Se há `data` antiga (keepPreviousData), preserva a tabela e sinaliza o erro
  // via freshness (stale) em vez de cobrir tudo.
  if (isError && !data) {
    return (
      <ReportErrorState
        parsed={parseFetchError(error)}
        onRetry={handleRefresh}
        isRetrying={isFetching}
      />
    );
  }

  return (
    <div className="space-y-6">
      <header className="flex flex-wrap items-end justify-between gap-x-6 gap-y-2">
        <div className="min-w-0">
          <h1 className="text-3xl font-bold tracking-tight text-foreground">
            Relatório por Origem
          </h1>
          <p className="mt-1 text-sm text-muted-foreground">
            {companyId
              ? `${label} · contatos do período, classificados por tag CRM`
              : "Contatos do período, classificados por tag CRM"}
          </p>
        </div>
        <div className="flex items-center gap-2">
          <FreshnessIndicator
            updatedAt={dataUpdatedAt || null}
            isFetching={isFetching}
            isStale={isStale || (isError && !!data)}
            onRefresh={handleRefresh}
          />
          <Button
            type="button"
            variant="ghost"
            size="sm"
            className="h-7 gap-1.5 text-xs text-muted-foreground"
            onClick={handleClearCache}
            disabled={isClearingCache || isFetching || !companyId}
            title="Limpa o cache do servidor (5 min) e força nova leitura no PostgREST"
          >
            <DatabaseZap className="h-3.5 w-3.5" aria-hidden />
            {isClearingCache ? "Limpando…" : "Limpar cache"}
          </Button>
        </div>
      </header>

      <PorOrigemFilters
        value={filters}
        onChange={setFilters}
        onExportXlsx={() => exportTo("xlsx")}
        onExportCsv={() => exportTo("csv")}
        isLoading={isLoading || isFetching}
      />

      {data?.summary && <SummaryCards summary={data.summary} />}

      <PorOrigemTable
        rows={data?.rows ?? []}
        total={data?.total ?? 0}
        page={page}
        pageSize={pageSize}
        isLoading={isLoading || isFetching}
        onPageChange={setPage}
      />

      <Glossary />
    </div>
  );
}

function Glossary() {
  return (
    <details className="rounded-lg border border-border bg-muted/30 px-5 py-3 text-sm text-muted-foreground">
      <summary className="cursor-pointer select-none font-medium text-foreground">
        O que estes termos significam?
      </summary>
      <dl className="mt-3 grid gap-x-8 gap-y-3 md:grid-cols-2">
        <div>
          <dt className="font-medium text-foreground">Contato</dt>
          <dd>
            Pessoa cadastrada no CRM via mensagem recebida (WhatsApp ou outro canal).
            Cada número/perfil único conta como um contato.
          </dd>
        </div>
        <div>
          <dt className="font-medium text-foreground">Tag CRM</dt>
          <dd>
            Tag aplicada ao contato no CRM (tagType=CRM), geralmente identificando
            origem da campanha (Instagram, indicação, ads) ou estado da jornada.
            Tags de outros tipos são ignoradas no relatório.
          </dd>
        </div>
        <div>
          <dt className="font-medium text-foreground">Sem classificação</dt>
          <dd>
            Contato sem nenhuma tag CRM. Fica invisível para análises por origem,
            então classificar é uma ação direta para o time operacional.
          </dd>
        </div>
        <div>
          <dt className="font-medium text-foreground">Exportar</dt>
          <dd>
            CSV (`;` como separador, BOM para Excel pt-BR) ou XLSX. Mantém o
            período atual e ignora paginação: exporta o recorte inteiro.
          </dd>
        </div>
      </dl>
    </details>
  );
}
