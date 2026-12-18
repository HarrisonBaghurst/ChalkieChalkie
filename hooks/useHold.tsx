"use client";

import React, { useEffect, useRef, useState } from "react";

export const HOLD_DURATION_MS = 1500;

const isHoldKey = (e: React.KeyboardEvent) =>
    e.key === "Enter" || e.key === " ";

export const useHold = (onComplete: () => Promise<void> | void) => {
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

    const handlers = {
        onPointerDown: (e: React.PointerEvent<HTMLElement>) => {
            if (e.button !== 0) return;
            e.currentTarget.setPointerCapture(e.pointerId);
            start();
        },
        onPointerUp: release,
        onPointerCancel: release,
        onLostPointerCapture: release,
        onContextMenu: (e: React.MouseEvent) => e.preventDefault(),
        onKeyDown: (e: React.KeyboardEvent) => {
            if (!isHoldKey(e)) return;
            e.preventDefault();
            if (!e.repeat) start();
        },
        onKeyUp: (e: React.KeyboardEvent) => {
            if (isHoldKey(e)) release();
        },
        onBlur: release,
    };

    return { holding, busy, handlers };
};

export const HoldFill = ({ holding }: { holding: boolean }) => (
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
);
