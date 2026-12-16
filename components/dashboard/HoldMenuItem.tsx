"use client";

import React, { useEffect, useRef, useState } from "react";
import { DropdownMenuItem } from "@/components/ui/dropdown-menu";

export const HOLD_DURATION_MS = 1500;

type HoldMenuItemProps = {
    label: string;
    busyLabel: string;
    onComplete: () => Promise<void> | void;
};

const HoldMenuItem = ({ label, busyLabel, onComplete }: HoldMenuItemProps) => {
    const [holding, setHolding] = useState(false);
    const [busy, setBusy] = useState(false);
    const timer = useRef<ReturnType<typeof setTimeout> | null>(null);

    const clear = () => {
        if (timer.current) clearTimeout(timer.current);
        timer.current = null;
    };

    useEffect(() => clear, []);

    const start = () => {
        if (busy || timer.current) return;
        setHolding(true);
        timer.current = setTimeout(async () => {
            timer.current = null;
            setBusy(true);
            try {
                await onComplete();
            } finally {
                setBusy(false);
                setHolding(false);
            }
        }, HOLD_DURATION_MS);
    };

    const release = () => {
        if (busy) return;
        clear();
        setHolding(false);
    };

    const isHoldKey = (e: React.KeyboardEvent) =>
        e.key === "Enter" || e.key === " ";

    return (
        <DropdownMenuItem
            variant="destructive"
            disabled={busy}
            className="mt-1.5 overflow-hidden bg-destructive/10 text-destructive-light select-none touch-none data-[variant=destructive]:text-destructive-light data-[variant=destructive]:focus:text-destructive-light"
            onSelect={(e) => e.preventDefault()}
            onPointerDown={(e) => {
                if (e.button !== 0) return;
                e.currentTarget.setPointerCapture(e.pointerId);
                start();
            }}
            onPointerUp={release}
            onPointerCancel={release}
            onLostPointerCapture={release}
            onContextMenu={(e) => e.preventDefault()}
            onKeyDown={(e) => {
                if (!isHoldKey(e)) return;
                e.preventDefault();
                if (!e.repeat) start();
            }}
            onKeyUp={(e) => {
                if (isHoldKey(e)) release();
            }}
            onBlur={release}
        >
            <span
                aria-hidden
                className="absolute inset-0 origin-left bg-destructive/40"
                style={{
                    transform: holding ? "scaleX(1)" : "scaleX(0)",
                    transition: holding
                        ? `transform ${HOLD_DURATION_MS}ms linear`
                        : "transform 200ms ease-out",
                }}
            />
            <span className="relative">{busy ? busyLabel : label}</span>
        </DropdownMenuItem>
    );
};

export default HoldMenuItem;
