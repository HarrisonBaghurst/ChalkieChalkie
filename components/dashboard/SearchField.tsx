"use client";

import { Search } from "lucide-react";
import { cn } from "@/lib/utils";
import { Input } from "@/components/ui/input";
import { TOOLBAR_CONTROL_HEIGHT } from "./toolbarControl";

type SearchFieldProps = {
    value: string;
    onChange: (value: string) => void;
    placeholder: string;
    className?: string;
};

const PAD_CLASS = "pl-9 pr-5 text-small";

const SearchField = ({
    value,
    onChange,
    placeholder,
    className,
}: SearchFieldProps) => (
    <div className={cn("relative grid shrink-0 items-center", className)}>
        <span
            aria-hidden
            className={cn(
                "invisible col-start-1 row-start-1 h-0 overflow-hidden whitespace-pre border",
                PAD_CLASS,
            )}
        >
            {placeholder}
        </span>
        <Input
            type="text"
            variant="control"
            value={value}
            onChange={(e) => onChange(e.target.value)}
            placeholder={placeholder}
            aria-label={placeholder}
            className={cn(
                "col-start-1 row-start-1",
                PAD_CLASS,
                TOOLBAR_CONTROL_HEIGHT,
            )}
        />
        <Search
            aria-hidden
            className="pointer-events-none absolute left-3 size-4 text-foreground-third"
        />
    </div>
);

export default SearchField;
