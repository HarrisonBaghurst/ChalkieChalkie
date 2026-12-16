import React from "react";
import Skeleton from "@/components/ui/Skeleton";
import { DataTableRow } from "../DataTable";
import {
    WORKSPACE_TABLE_COLUMNS,
    WorkspaceColumnKey,
} from "@/lib/dashboardTableColumns";

const cells: Record<WorkspaceColumnKey, React.ReactNode> = {
    person: (
        <div className="flex items-center gap-3">
            <Skeleton className="size-8 shrink-0 radius-tag" />
            <div className="flex w-full flex-col gap-1.5">
                <Skeleton className="h-4 w-3/5" />
                <Skeleton className="h-3 w-1/4" />
            </div>
        </div>
    ),
    startTime: <Skeleton className="h-4 w-4/5" />,
    status: <Skeleton className="h-6 w-24 radius-tag" />,
    title: <Skeleton className="h-4 w-3/4" />,
    actions: (
        <div className="flex justify-end">
            <Skeleton className="h-8 w-8 radius-control" />
        </div>
    ),
};

const WorkspaceTableRowSkeleton = () => (
    <DataTableRow columns={WORKSPACE_TABLE_COLUMNS} cells={cells} />
);

export default WorkspaceTableRowSkeleton;
