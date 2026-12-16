"use client";

import React, { useState } from "react";
import {
    DropdownMenu,
    DropdownMenuContent,
    DropdownMenuItem,
    DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import HoldMenuItem from "./HoldMenuItem";

export type RowAction = {
    label: string;
    onSelect: () => void;
    variant?: "default" | "destructive";
    disabled?: boolean;
    alert?: boolean;
};

type RowActionsMenuProps = {
    actions: RowAction[];
    label?: string;
    alert?: string;
    hold?: HoldAction;
};

export type HoldAction = {
    label: string;
    busyLabel: string;
    onComplete: () => Promise<void> | void;
};

// Stops propagation so opening the menu doesn't fire the row's own onClick.
const RowActionsMenu = ({
    actions,
    label = "Row actions",
    alert,
    hold,
}: RowActionsMenuProps) => {
    const [open, setOpen] = useState(false);

    const runAction = (action: () => void) => (e: React.MouseEvent) => {
        e.stopPropagation();
        action();
    };

    return (
        <div className="flex justify-end">
            <DropdownMenu open={open} onOpenChange={setOpen}>
                <DropdownMenuTrigger
                    aria-label={label}
                    onClick={(e) => e.stopPropagation()}
                    className="relative flex h-8 w-8 cursor-pointer items-center justify-center radius-control text-foreground-third outline-none hover:bg-foreground-third/20 hover:text-foreground-second focus-visible:ring-3 focus-visible:ring-ring/50"
                >
                    <span className="flex flex-col gap-0.5">
                        <span className="h-1 w-1 rounded-full bg-current" />
                        <span className="h-1 w-1 rounded-full bg-current" />
                        <span className="h-1 w-1 rounded-full bg-current" />
                    </span>
                    {alert && (
                        <>
                            <span
                                aria-hidden
                                className="absolute top-0.5 right-0.5 size-2 rounded-full bg-amber-400"
                            />
                            <span className="sr-only">{alert}</span>
                        </>
                    )}
                </DropdownMenuTrigger>
                <DropdownMenuContent
                    align="end"
                    className="w-40"
                    onClick={(e) => e.stopPropagation()}
                >
                    {actions.map((action) => (
                        <DropdownMenuItem
                            key={action.label}
                            variant={action.variant}
                            disabled={action.disabled}
                            onClick={runAction(action.onSelect)}
                        >
                            {action.alert && (
                                <span
                                    aria-hidden
                                    className="size-1.5 shrink-0 rounded-full bg-amber-400"
                                />
                            )}
                            {action.label}
                        </DropdownMenuItem>
                    ))}
                    {hold && (
                        <HoldMenuItem
                            label={hold.label}
                            busyLabel={hold.busyLabel}
                            onComplete={async () => {
                                await hold.onComplete();
                                setOpen(false);
                            }}
                        />
                    )}
                </DropdownMenuContent>
            </DropdownMenu>
        </div>
    );
};

export default RowActionsMenu;
