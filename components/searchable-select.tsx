"use client";

import * as React from "react";
import { Check, ChevronsUpDown } from "lucide-react";
import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import {
  Command,
  CommandEmpty,
  CommandGroup,
  CommandInput,
  CommandItem,
  CommandList,
} from "@/components/ui/command";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";

interface SearchableSelectProps {
  options: { value: string; label: string }[];
  value: string;
  onValueChange: (value: string) => void;
  placeholder?: string;
  emptyMessage?: string;
  className?: string;
  disabled?: boolean;
}

export function SearchableSelect({
  options,
  value,
  onValueChange,
  placeholder = "Select option...",
  emptyMessage = "No option found.",
  className,
  disabled = false,
}: SearchableSelectProps) {
  const [open, setOpen] = React.useState(false);

  return (
    <Popover open={open} onOpenChange={setOpen}>
      <PopoverTrigger asChild>
        <Button
          variant="outline"
          role="combobox"
          aria-expanded={open}
          className={cn(
            // Use CSS vars so it flips with the theme automatically
            "w-full justify-between bg-background border-border text-foreground hover:bg-muted hover:text-foreground rounded-xl h-10 px-4 transition-all focus:ring-1 focus:ring-[#00BC7D] outline-none font-medium",
            !value && "text-muted-foreground",
            className
          )}
          disabled={disabled}
        >
          <span className="truncate text-sm">
            {value
              ? options.find((option) => option.value === value)?.label
              : placeholder}
          </span>
          <ChevronsUpDown className="ml-2 h-4 w-4 shrink-0 opacity-40" />
        </Button>
      </PopoverTrigger>

      <PopoverContent
        className="w-[--radix-popover-trigger-width] p-0 bg-popover border-border shadow-xl rounded-xl overflow-hidden z-[200]"
        sideOffset={4}
      >
        <Command className="bg-transparent">
          <CommandInput
            placeholder={`Search...`}
            className="h-10 border-none focus:ring-0 bg-transparent text-foreground placeholder:text-muted-foreground text-sm"
          />
          <CommandList className="max-h-[260px] custom-scrollbar">
            <CommandEmpty className="py-5 text-center text-sm text-muted-foreground font-medium">
              {emptyMessage}
            </CommandEmpty>
            <CommandGroup>
              {options.map((option) => (
                <CommandItem
                  key={option.value}
                  value={option.label}
                  onSelect={() => {
                    onValueChange(option.value === value ? "" : option.value);
                    setOpen(false);
                  }}
                  className="flex items-center gap-3 px-3 py-2.5 text-sm text-foreground aria-selected:bg-[#00BC7D]/10 aria-selected:text-[#00BC7D] cursor-pointer transition-colors hover:bg-muted"
                >
                  <div className={cn(
                    "w-4 h-4 rounded-full border flex items-center justify-center transition-all shrink-0",
                    value === option.value
                      ? "bg-[#00BC7D] border-[#00BC7D]"
                      : "border-border"
                  )}>
                    <Check
                      className={cn(
                        "h-2.5 w-2.5 text-white",
                        value === option.value ? "opacity-100" : "opacity-0"
                      )}
                    />
                  </div>
                  <span className="flex-1 font-medium truncate">{option.label}</span>
                </CommandItem>
              ))}
            </CommandGroup>
          </CommandList>
        </Command>
      </PopoverContent>
    </Popover>
  );
}
