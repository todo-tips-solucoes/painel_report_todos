"use client";

import * as React from "react";
import { cn } from "@/lib/utils";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { BarChart3, Eye, EyeOff } from "lucide-react";

type Cell = { weekday: number; hour: number; total: number };
type Props = { data: Cell[] };

const WEEKDAYS = ["Dom", "Seg", "Ter", "Qua", "Qui", "Sex", "Sáb"];
const FULL_WEEKDAYS = ["Domingo", "Segunda-feira", "Terça-feira", "Quarta-feira", "Quinta-feira", "Sexta-feira", "Sábado"];

// Rampa neutra (Ink Slate com alpha) sobe da quase-imperceptível à sombra densa.
// Telemetry Blue cheio só na faixa de pico — devolve The One Accent Rule.
function intensityClass(total: number, max: number): string {
  if (max === 0 || total === 0) return "bg-muted";
  const ratio = total / max;
  if (ratio > 0.85) return "bg-primary";
  if (ratio > 0.65) return "bg-foreground/55";
  if (ratio > 0.45) return "bg-foreground/40";
  if (ratio > 0.25) return "bg-foreground/25";
  if (ratio > 0.08) return "bg-foreground/15";
  return "bg-foreground/8";
}

// Labels semânticos para leitor de tela; o tooltip nativo (`title=`) já cobre hover/touch.
function cellAriaLabel(weekday: string, hour: number, total: number): string {
  const hh = String(hour).padStart(2, "0");
  if (total === 0) return `${weekday} ${hh}h, sem tickets`;
  if (total === 1) return `${weekday} ${hh}h, 1 ticket`;
  return `${weekday} ${hh}h, ${total} tickets`;
}

export function HeatmapChart({ data }: Props) {
  const [showFull, setShowFull] = React.useState(false);
  
  const max = data.reduce((a, c) => Math.max(a, c.total), 0);
  const byDayHour = new Map<string, number>();
  for (const c of data) byDayHour.set(`${c.weekday}|${c.hour}`, c.total);

  // Calcula o Top 5 de picos de atendimento
  const topPicos = React.useMemo(() => {
    return [...data]
      .filter((c) => c.total > 0)
      .sort((a, b) => b.total - a.total)
      .slice(0, 5);
  }, [data]);

  return (
    <div className="space-y-4">
      {/* Visualização de Mobile / Tablet: Lista Top 5 Picos */}
      <div className="block md:hidden">
        <div className="flex items-center gap-2 mb-3">
          <BarChart3 className="h-4 w-4 text-muted-foreground" aria-hidden />
          <h4 className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
            Top 5 Horários de Pico
          </h4>
        </div>
        
        {topPicos.length === 0 ? (
          <div className="text-xs text-muted-foreground italic py-2">
            Nenhum dado de atendimento registrado no período.
          </div>
        ) : (
          <div className="space-y-2.5">
            {topPicos.map((pico, idx) => {
              const pct = max > 0 ? (pico.total / max) * 100 : 0;
              const formatHour = `${String(pico.hour).padStart(2, "0")}:00`;
              return (
                <div key={idx} className="flex flex-col gap-1 p-2.5 rounded-md border border-border bg-background/50">
                  <div className="flex justify-between items-center text-xs">
                    <div className="flex items-center gap-1.5 font-medium">
                      <span className="text-muted-foreground font-semibold">#{idx + 1}</span>
                      <span className="text-foreground">{FULL_WEEKDAYS[pico.weekday]}</span>
                      <span className="text-muted-foreground">às</span>
                      <Badge variant="subtle" className="text-[10px] font-mono px-1 py-0 h-4">
                        {formatHour}
                      </Badge>
                    </div>
                    <div className="font-semibold text-foreground tabular-nums">
                      {pico.total === 1 ? "1 ticket" : `${pico.total} tickets`}
                    </div>
                  </div>
                  {/* Micro progress bar */}
                  <div className="w-full bg-muted rounded-full h-1.5 overflow-hidden" aria-hidden="true">
                    <div
                      className={cn(
                        "h-full rounded-full transition-all duration-300",
                        idx === 0 ? "bg-primary" : "bg-foreground/50"
                      )}
                      style={{ width: `${pct}%` }}
                    />
                  </div>
                </div>
              );
            })}
          </div>
        )}

        <div className="mt-4 flex justify-center">
          <Button
            type="button"
            variant="outline"
            size="sm"
            className="w-full h-8 text-xs font-medium gap-1.5"
            onClick={() => setShowFull(!showFull)}
          >
            {showFull ? (
              <>
                <EyeOff className="h-3.5 w-3.5" aria-hidden />
                Ocultar mapa completo
              </>
            ) : (
              <>
                <Eye className="h-3.5 w-3.5" aria-hidden />
                Ver mapa de calor completo
              </>
            )}
          </Button>
        </div>
      </div>

      {/* Grade de Mapa de Calor (Desktop sempre visível, Mobile opcional via botão) */}
      <div className={cn("overflow-x-auto", !showFull && "hidden md:block")}>
        <div
          className="inline-block min-w-full"
          role="img"
          aria-label={`Heatmap de tickets por dia da semana e hora. Pico de ${max} tickets em uma hora-dia.`}
        >
          {/* header de horas */}
          <div className="flex gap-[2px] pl-10 mb-1" aria-hidden="true">
            {Array.from({ length: 24 }).map((_, h) => (
              <div
                key={h}
                className="w-5 text-[10px] text-muted-foreground text-center tabular-nums"
              >
                {h % 3 === 0 ? h : ""}
              </div>
            ))}
          </div>
          {/* linhas */}
          {WEEKDAYS.map((wd, w) => (
            <div key={w} className="flex items-center gap-[2px] mb-[2px]">
              <div
                className="w-10 text-[11px] text-muted-foreground pr-2 text-right"
                aria-hidden="true"
              >
                {wd}
              </div>
              {Array.from({ length: 24 }).map((_, h) => {
                const total = byDayHour.get(`${w}|${h}`) ?? 0;
                return (
                  <div
                    key={h}
                    className={cn(
                      "w-5 h-5 rounded-sm transition-colors duration-150",
                      intensityClass(total, max)
                    )}
                    title={`${wd} ${String(h).padStart(2, "0")}h · ${total} tickets`}
                    role="img"
                    aria-label={cellAriaLabel(wd, h, total)}
                  />
                );
              })}
            </div>
          ))}
          <div className="mt-3 pl-10 flex flex-wrap items-center gap-x-4 gap-y-2 text-[11px] text-muted-foreground">
            <div className="flex items-center gap-2">
              <span>Menos</span>
              <div className="flex gap-[2px]" aria-hidden="true">
                {[0.05, 0.2, 0.4, 0.55, 0.75, 0.95].map((r, i) => (
                  <div
                    key={i}
                    className={cn(
                      "w-4 h-4 rounded-sm",
                      intensityClass(Math.ceil(r * max), max),
                    )}
                  />
                ))}
              </div>
              <span>Pico</span>
            </div>
            <span className="tabular-nums">
              Máximo por hora-dia: <span className="text-foreground font-medium">{max}</span>
            </span>
          </div>
        </div>
      </div>
    </div>
  );
}
