"use client";

import * as React from "react";
import { Input } from "@/components/ui/input";
import { AlertCircle } from "lucide-react";

type Props = {
  from: string;
  to: string;
  onChange: (next: { from: string; to: string }) => void;
};

export function DateRangePicker({ from, to, onChange }: Props) {
  const [localFrom, setLocalFrom] = React.useState(from);
  const [localTo, setLocalTo] = React.useState(to);

  React.useEffect(() => {
    setLocalFrom(from);
  }, [from]);

  React.useEffect(() => {
    setLocalTo(to);
  }, [to]);

  const isValid = !localFrom || !localTo || localFrom <= localTo;

  const handleFromChange = (newFrom: string) => {
    setLocalFrom(newFrom);
    if (newFrom && localTo && newFrom <= localTo) {
      onChange({ from: newFrom, to: localTo });
    }
  };

  const handleToChange = (newTo: string) => {
    setLocalTo(newTo);
    if (localFrom && newTo && localFrom <= newTo) {
      onChange({ from: localFrom, to: newTo });
    }
  };

  return (
    <div className="flex flex-col gap-1.5">
      <div className="flex items-center gap-2">
        <div className="flex flex-col gap-1">
          <label className="text-[11px] font-medium text-muted-foreground">De</label>
          <Input
            type="date"
            value={localFrom}
            onChange={(e) => handleFromChange(e.target.value)}
            className="w-[160px] h-8 text-xs focus-visible:ring-primary focus-visible:ring-2"
          />
        </div>
        <div className="flex flex-col gap-1">
          <label className="text-[11px] font-medium text-muted-foreground">Até</label>
          <Input
            type="date"
            value={localTo}
            onChange={(e) => handleToChange(e.target.value)}
            className="w-[160px] h-8 text-xs focus-visible:ring-primary focus-visible:ring-2"
          />
        </div>
      </div>
      {!isValid && (
        <div className="flex items-center gap-1 text-xs text-destructive font-medium animate-pulse" aria-live="polite">
          <AlertCircle className="h-3.5 w-3.5 shrink-0" aria-hidden />
          <span>A data inicial não pode ser posterior à final.</span>
        </div>
      )}
    </div>
  );
}
