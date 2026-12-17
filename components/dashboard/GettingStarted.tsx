"use client";

import Link from "next/link";
import { ChevronRightIcon } from "lucide-react";
import { cn } from "@/lib/utils";
import {
    ChecklistCounts,
    ChecklistRow,
    ChecklistSurface,
    resolveChecklist,
} from "@/lib/gettingStarted";
import { LinkRole } from "@/types/linkTypes";

type GettingStartedProps = {
    role: LinkRole;
    surface: ChecklistSurface;
    counts: ChecklistCounts;
    className?: string;
};

const Step = ({
    row,
    index,
    current,
}: {
    row: ChecklistRow;
    index: number;
    current: boolean;
}) => {
    const marker = (
        <span
            className={cn(
                "flex size-5 shrink-0 items-center justify-center rounded-full border text-caption",
                current
                    ? "border-foreground text-foreground"
                    : "border-foreground-third text-foreground-third",
            )}
        >
            {index + 1}
        </span>
    );

    const label = (
        <span
            className={cn(
                "text-small",
                row.done && "text-foreground-third line-through",
                current && "font-poppins-bold text-foreground",
                !row.done && !current && "text-foreground-second",
            )}
        >
            {row.title}
        </span>
    );

    if (row.href) {
        return (
            <Link
                href={row.href}
                aria-current="step"
                className="flex items-center gap-2 radius-tag outline-none underline-offset-4 hover:underline focus-visible:ring-3 focus-visible:ring-ring/50"
            >
                {marker}
                {label}
            </Link>
        );
    }

    return (
        <span
            aria-current={current ? "step" : undefined}
            className="flex items-center gap-2"
        >
            {marker}
            {label}
        </span>
    );
};

const GettingStarted = ({
    role,
    surface,
    counts,
    className,
}: GettingStartedProps) => {
    const rows = resolveChecklist(role, surface, counts);
    const next = rows.findIndex((row) => !row.done);

    return (
        <nav aria-label="Getting started" className={className}>
            <ol className="flex flex-wrap items-center gap-x-3 gap-y-2">
                {rows.map((row, index) => (
                    <li key={row.title} className="flex items-center gap-3">
                        {index > 0 && (
                            <ChevronRightIcon
                                aria-hidden
                                className="size-4 text-foreground-third"
                            />
                        )}
                        <Step row={row} index={index} current={index === next} />
                    </li>
                ))}
            </ol>
        </nav>
    );
};

export default GettingStarted;
