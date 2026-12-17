import { LinkRole } from "@/types/linkTypes";
import { actionHighlightHref } from "@/lib/dashboardActions";

export type ChecklistSurface = "dashboard" | "connections";

export type ChecklistCounts = {
    linkCount: number;
    workspaceCount: number;
    startedCount: number;
    hasPlan: boolean;
};

export type ChecklistRow = {
    title: string;
    done: boolean;
    href?: string;
};

const DASHBOARD_PATH = "/dashboard";
const CONNECTIONS_PATH = "/dashboard/connections";
const PRICING_PATH = "/pricing";

export const showChecklist = (counts: ChecklistCounts): boolean =>
    counts.startedCount === 0;

const lessonRowHref = (surface: ChecklistSurface): string | undefined =>
    surface === "connections" ? DASHBOARD_PATH : undefined;

const studentRows = (
    surface: ChecklistSurface,
    counts: ChecklistCounts,
): ChecklistRow[] => [
    {
        title: "Find and link a tutor",
        done: counts.linkCount > 0,
        href: actionHighlightHref(CONNECTIONS_PATH, "add-link"),
    },
    {
        title: "Your tutor schedules a lesson",
        done: counts.workspaceCount > 0,
    },
    {
        title: "Join your first lesson",
        done: counts.startedCount > 0,
        href: lessonRowHref(surface),
    },
];

const tutorRows = (
    surface: ChecklistSurface,
    counts: ChecklistCounts,
): ChecklistRow[] => [
    {
        title: "Choose your plan",
        done: counts.hasPlan,
        href: PRICING_PATH,
    },
    {
        title: "Link your first student",
        done: counts.linkCount > 0,
        href: actionHighlightHref(CONNECTIONS_PATH, "add-link"),
    },
    {
        title: "Create your first workspace",
        done: counts.workspaceCount > 0,
        href: actionHighlightHref(DASHBOARD_PATH, "create-workspace"),
    },
    {
        title: "Run your first lesson",
        done: counts.startedCount > 0,
        href: lessonRowHref(surface),
    },
];

export const resolveChecklist = (
    role: LinkRole,
    surface: ChecklistSurface,
    counts: ChecklistCounts,
): ChecklistRow[] => {
    const rows =
        role === "tutor"
            ? tutorRows(surface, counts)
            : studentRows(surface, counts);

    const next = rows.findIndex((row) => !row.done);

    return rows.map((row, index) =>
        index === next ? row : { ...row, href: undefined },
    );
};
