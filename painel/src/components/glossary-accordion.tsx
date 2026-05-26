"use client";

import * as React from "react";
import { BookOpen, ChevronDown } from "lucide-react";
import { cn } from "@/lib/utils";

export type GlossaryEntry = {
  term: string;
  definition: string;
};

type Props = {
  entries: GlossaryEntry[];
  isOpen?: boolean;
  onToggle?: (open: boolean) => void;
  className?: string;
};

export function GlossaryAccordion({ entries, isOpen: controlledIsOpen, onToggle, className }: Props) {
  const [localIsOpen, setLocalIsOpen] = React.useState(false);
  const isControlled = controlledIsOpen !== undefined;
  const isOpen = isControlled ? controlledIsOpen : localIsOpen;

  const handleToggle = (e: React.SyntheticEvent<HTMLDetailsElement>) => {
    const nextOpen = e.currentTarget.open;
    if (!isControlled) {
      setLocalIsOpen(nextOpen);
    }
    if (onToggle) {
      onToggle(nextOpen);
    }
  };

  // Referência ao elemento DOM details para controle por atalhos
  const detailsRef = React.useRef<HTMLDetailsElement>(null);

  React.useEffect(() => {
    if (isControlled && detailsRef.current) {
      detailsRef.current.open = controlledIsOpen;
    }
  }, [controlledIsOpen, isControlled]);

  return (
    <details
      ref={detailsRef}
      open={isOpen}
      onToggle={handleToggle}
      className={cn(
        "group rounded-lg border border-border bg-muted/20 transition-all duration-200",
        "focus-within:ring-2 focus-within:ring-primary/20",
        className
      )}
    >
      <summary
        className={cn(
          "flex items-center justify-between cursor-pointer select-none px-5 py-3.5",
          "list-none [&::-webkit-details-marker]:hidden", // Oculta o triângulo nativo
          "text-sm font-medium text-foreground hover:bg-muted/30 transition-colors focus:outline-none"
        )}
      >
        <div className="flex items-center gap-2">
          <BookOpen className="h-4 w-4 text-muted-foreground group-hover:text-foreground transition-colors" aria-hidden />
          <span>O que estes termos significam?</span>
        </div>
        <div className="flex items-center gap-2">
          <span className="text-[10px] text-muted-foreground/60 hidden sm:inline-block font-normal">
            Pressione <kbd className="px-1.5 py-0.5 rounded border border-border bg-background text-[9px] font-sans font-medium">?</kbd> para atalho
          </span>
          <ChevronDown
            className="h-4 w-4 text-muted-foreground group-hover:text-foreground transition-transform duration-200 group-open:rotate-180"
            aria-hidden
          />
        </div>
      </summary>
      <div className="border-t border-border/60 bg-background/50 px-5 py-4">
        <dl className="grid gap-x-8 gap-y-4 md:grid-cols-2">
          {entries.map((entry, idx) => (
            <div key={idx} className="group/item flex flex-col gap-1 pl-3 border-l border-border hover:border-primary/60 transition-colors">
              <dt className="text-sm font-semibold text-foreground tracking-tight">
                {entry.term}
              </dt>
              <dd className="text-xs text-muted-foreground leading-relaxed">
                {entry.definition}
              </dd>
            </div>
          ))}
        </dl>
      </div>
    </details>
  );
}
