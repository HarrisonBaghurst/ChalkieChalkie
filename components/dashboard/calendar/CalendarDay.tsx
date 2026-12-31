"use client";

import React, { useCallback, useEffect, useRef, useState } from "react";
import { ChevronDown } from "lucide-react";
import { cn } from "@/lib/utils";
import { CALENDAR_LESSON_ATTR } from "./CalendarLesson";

type CalendarDayProps = {
    date: Date;
    inMonth: boolean;
    isToday: boolean;
    label: string;
    onCreate?: () => void;
    children?: React.ReactNode;
};

const CalendarDay = ({
    date,
    inMonth,
    isToday,
    label,
    onCreate,
    children,
}: CalendarDayProps) => {
    const listRef = useRef<HTMLDivElement>(null);
    const [more, setMore] = useState(false);

    const measure = useCallback(() => {
        const list = listRef.current;
        if (!list) return;
        setMore(list.scrollTop + list.clientHeight < list.scrollHeight - 1);
    }, []);

    useEffect(() => {
        const list = listRef.current;
        if (!list) return;
        const observer = new ResizeObserver(measure);
        observer.observe(list);
        Array.from(list.children).forEach((child) => observer.observe(child));
        return () => observer.disconnect();
    }, [measure, children]);

    const handleClick = (e: React.MouseEvent<HTMLDivElement>) => {
        if (!onCreate) return;
        const target = e.target as HTMLElement;
        if (!e.currentTarget.contains(target)) return;
        if (target.closest(`[${CALENDAR_LESSON_ATTR}]`)) return;
        onCreate();
    };

    return (
        <div
            onClick={handleClick}
            className={cn(
                "relative flex min-h-0 min-w-0 flex-col gap-1 bg-card-background p-2",
                !inMonth && "hatched",
                isToday && "ring-1 ring-inset ring-cta",
                onCreate &&
                    "cursor-pointer transition-colors hover:bg-card-background-hover",
            )}
        >
            <time
                dateTime={date.toISOString()}
                aria-label={label}
                className={cn(
                    "shrink-0 px-1.5 text-small",
                    isToday
                        ? "font-poppins-bold text-foreground"
                        : inMonth
                          ? "text-foreground-second"
                          : "text-foreground-third",
                )}
            >
                {date.getDate()}
            </time>
            <div
                ref={listRef}
                onScroll={measure}
                className={cn(
                    "relative flex min-h-0 flex-1 flex-col gap-0.5 overflow-y-auto [scrollbar-width:none] [&::-webkit-scrollbar]:hidden",
                )}
            >
                {children}
            </div>
            {more && (
                <div
                    aria-hidden
                    className="pointer-events-none absolute inset-x-0 bottom-0 flex h-10 items-end justify-center bg-linear-to-t from-background/70 to-transparent pb-1"
                >
                    <ChevronDown className="size-4 text-foreground-second" />
                </div>
            )}
        </div>
    );
};

export default CalendarDay;
