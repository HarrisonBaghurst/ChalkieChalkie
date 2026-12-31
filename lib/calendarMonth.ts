import { Workspace } from "@/types/userTypes";

export const CALENDAR_WEEKDAYS = [
    "Mon",
    "Tue",
    "Wed",
    "Thu",
    "Fri",
    "Sat",
    "Sun",
] as const;

export const startOfMonth = (date: Date): Date =>
    new Date(date.getFullYear(), date.getMonth(), 1);

export const addMonths = (month: Date, offset: number): Date =>
    new Date(month.getFullYear(), month.getMonth() + offset, 1);

export const startOfDay = (date: Date): Date =>
    new Date(date.getFullYear(), date.getMonth(), date.getDate());

export const dayKey = (date: Date): string =>
    `${date.getFullYear()}-${date.getMonth() + 1}-${date.getDate()}`;

export const monthGrid = (month: Date): Date[] => {
    const first = startOfMonth(month);
    const lead = (first.getDay() + 6) % 7;
    const daysInMonth = new Date(
        first.getFullYear(),
        first.getMonth() + 1,
        0,
    ).getDate();
    const weeks = Math.ceil((lead + daysInMonth) / 7);
    return Array.from(
        { length: weeks * 7 },
        (_, i) =>
            new Date(
                first.getFullYear(),
                first.getMonth(),
                first.getDate() - lead + i,
            ),
    );
};

export const groupByDay = (
    workspaces: Workspace[],
): Map<string, Workspace[]> => {
    const byDay = new Map<string, Workspace[]>();
    workspaces.forEach((w) => {
        if (!w.startTime) return;
        const start = new Date(w.startTime);
        if (Number.isNaN(start.getTime())) return;
        const key = dayKey(start);
        const list = byDay.get(key);
        if (list) list.push(w);
        else byDay.set(key, [w]);
    });
    byDay.forEach((list) =>
        list.sort(
            (a, b) =>
                new Date(a.startTime!).getTime() -
                new Date(b.startTime!).getTime(),
        ),
    );
    return byDay;
};

export const formatMonthName = (month: Date): string =>
    month.toLocaleDateString("en-GB", { month: "long" });

export const formatDayLabel = (date: Date): string =>
    date.toLocaleDateString("en-GB", {
        weekday: "long",
        day: "numeric",
        month: "long",
    });

export const formatClockTime = (iso: string): string =>
    new Date(iso).toLocaleTimeString("en-GB", {
        hour: "2-digit",
        minute: "2-digit",
    });
