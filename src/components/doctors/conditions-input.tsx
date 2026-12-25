"use client";

import { useState } from "react";
import { XIcon } from "lucide-react";
import { Input } from "@/components/ui/input";

type ConditionsInputProps = {
  id: string;
  value: string[];
  onChange: (value: string[]) => void;
  invalid?: boolean;
};

export function ConditionsInput({ id, value, onChange, invalid }: ConditionsInputProps) {
  const [draft, setDraft] = useState("");

  function addDraft() {
    const items = draft
      .split(",")
      .map((item) => item.trim().replace(/\s+/g, " "))
      .filter(Boolean);
    if (items.length === 0) return;
    onChange([...new Set([...value, ...items])].slice(0, 12));
    setDraft("");
  }

  return (
    <div className="space-y-2">
      <Input
        id={id}
        className="h-11"
        placeholder="Type a condition and press Enter, for example Hypertension"
        value={draft}
        aria-invalid={invalid}
        onChange={(event) => setDraft(event.target.value)}
        onBlur={addDraft}
        onKeyDown={(event) => {
          if (event.key === "Enter" || event.key === ",") {
            event.preventDefault();
            addDraft();
          }
        }}
      />
      {value.length > 0 && (
        <ul className="flex flex-wrap gap-2">
          {value.map((item) => (
            <li
              key={item}
              className="inline-flex items-center gap-1 rounded-full bg-secondary py-1 pr-1 pl-3 text-sm font-semibold text-secondary-foreground"
            >
              {item}
              <button
                type="button"
                className="flex size-5 items-center justify-center rounded-full hover:bg-background/60"
                aria-label={`Remove ${item}`}
                onClick={() => onChange(value.filter((entry) => entry !== item))}
              >
                <XIcon className="size-3.5" />
              </button>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
