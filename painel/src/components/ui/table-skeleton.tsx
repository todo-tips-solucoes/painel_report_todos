import * as React from "react";
import { cn } from "@/lib/utils";

type Props = {
  cols: number;
  rows?: number;
  className?: string;
};

export function TableSkeleton({ cols, rows = 5, className }: Props) {
  return (
    <div className={cn("w-full overflow-hidden border border-border rounded-lg bg-background", className)}>
      <div className="overflow-x-auto">
        <table className="w-full caption-bottom text-sm">
          <thead className="bg-muted/50 border-b border-border">
            <tr>
              {Array.from({ length: cols }).map((_, c) => (
                <th key={c} className="h-10 px-3 text-left align-middle">
                  <div className="h-3 w-16 animate-pulse rounded bg-muted/60 motion-reduce:animate-none" />
                </th>
              ))}
            </tr>
          </thead>
          <tbody className="[&_tr:last-child]:border-0">
            {Array.from({ length: rows }).map((_, r) => (
              <tr key={r} className="border-b border-border hover:bg-muted/30 transition-colors">
                {Array.from({ length: cols }).map((_, c) => {
                  // Varia o tamanho das barras de esqueleto horizontalmente para simular dados de verdade
                  const widthClass =
                    c % 4 === 0
                      ? "w-[40%]"
                      : c % 4 === 1
                        ? "w-[75%]"
                        : c % 4 === 2
                          ? "w-[55%]"
                          : "w-[90%]";
                  return (
                    <td key={c} className="px-3 py-4 align-top">
                      <div className={cn("h-4 animate-pulse rounded bg-muted/40 motion-reduce:animate-none", widthClass)} />
                    </td>
                  );
                })}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
