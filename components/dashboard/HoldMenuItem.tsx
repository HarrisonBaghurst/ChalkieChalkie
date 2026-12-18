"use client";

import React from "react";
import { DropdownMenuItem } from "@/components/ui/dropdown-menu";
import { HoldFill, useHold } from "@/hooks/useHold";

type HoldMenuItemProps = {
    label: string;
    busyLabel: string;
    onComplete: () => Promise<void> | void;
};

const HoldMenuItem = ({ label, busyLabel, onComplete }: HoldMenuItemProps) => {
    const { holding, busy, handlers } = useHold(onComplete);

    return (
        <DropdownMenuItem
            variant="destructive"
            disabled={busy}
            className="mt-1.5 overflow-hidden bg-destructive/10 text-destructive-light select-none touch-none data-[variant=destructive]:text-destructive-light data-[variant=destructive]:focus:text-destructive-light"
            onSelect={(e) => e.preventDefault()}
            {...handlers}
        >
            <HoldFill holding={holding} />
            <span className="relative">{busy ? busyLabel : label}</span>
        </DropdownMenuItem>
    );
};

export default HoldMenuItem;
