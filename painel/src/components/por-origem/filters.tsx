"use client";

import * as React from "react";
import { Button } from "@/components/ui/button";
import { DateRangePicker } from "@/components/date-range-picker";
import { PeriodChips } from "@/components/period-chips";
import { Download } from "lucide-react";

export type PorOrigemFilters = {
  from: string;
  to: string;
};

type Props = {
  value: PorOrigemFilters;
  onChange: (next: PorOrigemFilters) => void;
  onExportXlsx: () => void;
  onExportCsv: () => void;
  isLoading?: boolean;
};

export function PorOrigemFilters({ value, onChange, onExportXlsx, onExportCsv, isLoading }: Props) {
  return (
    <div className="rounded-lg bg-muted/30 px-4 py-3 space-y-3">
      <PeriodChips
        value={{ from: value.from, to: value.to }}
        onChange={({ from, to }) => onChange({ ...value, from, to })}
      />

      <div className="flex flex-wrap items-end gap-3">
        <DateRangePicker
          from={value.from}
          to={value.to}
          onChange={({ from, to }) => onChange({ ...value, from, to })}
        />

        <div className="ml-auto flex flex-wrap gap-2">
          <Button variant="outline" size="sm" onClick={onExportCsv} disabled={isLoading}>
            <Download className="h-4 w-4" aria-hidden /> CSV
          </Button>
          <Button variant="outline" size="sm" onClick={onExportXlsx} disabled={isLoading}>
            <Download className="h-4 w-4" aria-hidden /> Excel
          </Button>
        </div>
      </div>
    </div>
  );
}
