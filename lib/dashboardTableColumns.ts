import { TableColumn } from "@/lib/tableColumns";

export type WorkspaceColumnKey =
    | "person"
    | "startTime"
    | "status"
    | "title"
    | "actions";

export const WORKSPACE_TABLE_COLUMNS = [
    { key: "person", label: "Person", minWidth: 240, pin: "left" },
    { key: "startTime", label: "Start time", minWidth: 160, grow: 160 },
    { key: "status", label: "Status", minWidth: 180, grow: 180 },
    { key: "title", label: "Title", minWidth: 200, grow: 360 },
    { key: "actions", label: "", minWidth: 56, pin: "right" },
] as const satisfies readonly TableColumn<WorkspaceColumnKey>[];
