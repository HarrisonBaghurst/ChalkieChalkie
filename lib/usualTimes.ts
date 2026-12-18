import { Workspace } from "@/types/userTypes";

const pad = (n: number) => String(n).padStart(2, "0");

export const usualStartTimes = (
    workspaces: Pick<Workspace, "startTime">[],
    limit = 3,
): string[] => {
    const counts = new Map<string, { count: number; latest: number }>();

    workspaces.forEach((w) => {
        if (!w.startTime) return;
        const date = new Date(w.startTime);
        const at = date.getTime();
        if (Number.isNaN(at)) return;
        const key = `${pad(date.getHours())}:${pad(date.getMinutes())}`;
        const entry = counts.get(key);
        counts.set(key, {
            count: (entry?.count ?? 0) + 1,
            latest: Math.max(entry?.latest ?? 0, at),
        });
    });

    return Array.from(counts.entries())
        .sort(([, a], [, b]) => b.count - a.count || b.latest - a.latest)
        .slice(0, limit)
        .map(([key]) => key);
};
