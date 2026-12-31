import Image from "next/image";
import { Rows3Icon, SlidersHorizontalIcon } from "lucide-react";
import Skeleton from "@/components/ui/Skeleton";
import { WORKSPACE_TABLE_COLUMNS } from "@/lib/dashboardTableColumns";
import DataTable from "../DataTable";
import SearchField from "../SearchField";
import WorkspaceTableRowSkeleton from "./WorkspaceTableRowSkeleton";
import { MobileListSkeleton } from "./MobileRowSkeleton";

const PLACEHOLDER_ROWS = 5;

const ControlsSkeleton = () => {
    const tabs = ["Upcoming", "Previous", "All"];

    return (
        <div className="flex flex-col gap-3 md:flex-row md:flex-wrap md:items-center md:justify-between md:gap-4">
            <div className="flex w-full items-center gap-1 control-surface p-1 md:w-fit">
                {tabs.map((label, i) => (
                    <div
                        key={label}
                        className={`flex flex-1 items-center justify-center gap-2 radius-tag px-3 py-1.5 text-small ${
                            i === 0
                                ? "bg-foreground-third/30 text-foreground"
                                : "text-foreground-third"
                        }`}
                    >
                        <span className="text-small">{label}</span>
                        <Skeleton className="h-3 w-3" />
                    </div>
                ))}
            </div>
            <div className="flex flex-col gap-3 md:flex-row md:items-center">
                <div aria-hidden className="pointer-events-none w-full md:w-fit">
                    <SearchField
                        value=""
                        onChange={() => {}}
                        placeholder="Search sessions..."
                        className="w-full md:w-fit"
                    />
                </div>
                <div className="control-surface flex w-full items-center justify-between gap-2 py-2 px-3 text-small text-foreground-second md:hidden">
                    <span className="flex items-center gap-2">
                        <SlidersHorizontalIcon className="size-4 text-foreground-third" />
                        Filters
                    </span>
                    <span className="text-caption text-foreground-third">
                        None
                    </span>
                </div>
                <div className="hidden md:flex md:items-center md:gap-3">
                    <div className="control-surface py-2 px-3 flex items-center justify-between text-small gap-2 text-foreground-third">
                        <span>Members</span>
                        <Image
                            src="/icons/chevron-down.svg"
                            alt=""
                            width={12}
                            height={12}
                            className="opacity-50 shrink-0"
                        />
                    </div>
                    <div className="control-surface text-foreground-third py-2 px-3 text-small whitespace-nowrap opacity-60">
                        Clear filters
                    </div>
                    <div className="control-surface px-2.5 py-2 text-small text-foreground-third">
                        <Rows3Icon className="size-4 align-middle" />
                    </div>
                </div>
            </div>
        </div>
    );
};

const TableSkeleton = () => {
    return (
        <DataTable
            columns={WORKSPACE_TABLE_COLUMNS}
            toolbar={<ControlsSkeleton />}
        >
            {Array.from({ length: PLACEHOLDER_ROWS }).map((_, i) => (
                <WorkspaceTableRowSkeleton key={i} />
            ))}
        </DataTable>
    );
};

const DashboardSkeleton = () => {
    return (
        <div className="w-full min-w-0 h-fit">
            <div className="flex flex-col gap-4 md:hidden">
                <ControlsSkeleton />
                <MobileListSkeleton rows={PLACEHOLDER_ROWS} showStatus />
            </div>
            <div className="hidden md:block">
                <TableSkeleton />
            </div>
        </div>
    );
};

export default DashboardSkeleton;
