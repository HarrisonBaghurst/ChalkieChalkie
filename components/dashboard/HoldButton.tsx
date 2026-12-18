"use client";

import React from "react";
import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import { HoldFill, useHold } from "@/hooks/useHold";

type HoldButtonProps = {
    label: string;
    busyLabel: string;
    onComplete: () => Promise<void> | void;
    className?: string;
};

const HoldButton = ({
    label,
    busyLabel,
    onComplete,
    className,
}: HoldButtonProps) => {
    const { holding, busy, handlers } = useHold(onComplete);

    return (
        <Button
            variant="ghost"
            disabled={busy}
            className={cn(
                "relative overflow-hidden bg-destructive/10 text-destructive-light select-none touch-none hover:bg-destructive/15",
                className,
            )}
            {...handlers}
        >
            <HoldFill holding={holding} />
            <span className="relative">{busy ? busyLabel : label}</span>
        </Button>
    );
};

export default HoldButton;
