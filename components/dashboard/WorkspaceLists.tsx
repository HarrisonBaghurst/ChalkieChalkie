"use client";

import React, { useMemo, useState } from "react";
import WorkspaceControls, { TabId, WorkspaceTab } from "./WorkspaceControls";
import WorkspaceTable, { WorkspaceRow } from "./WorkspaceTable";
import WorkspaceList from "./mobile/WorkspaceList";
import { userInfo, Workspace } from "@/types/userTypes";
import { DashboardFilterState } from "@/lib/dashboardFilters";
import {
    UPCOMING_TABLE_COLUMNS,
    WORKSPACE_TABLE_COLUMNS,
} from "@/lib/dashboardTableColumns";

type WorkspaceListsProps = {
    upcoming: Workspace[];
    previous: Workspace[];
    feedbackDue: boolean;
    usersMap: Record<string, userInfo>;
    collaborators: userInfo[];
    filters: DashboardFilterState;
    hasActiveFilters: boolean;
    countSlots: number;
    onChangeSearch: (search: string) => void;
    onChangeCollaboratorIds: (ids: string[]) => void;
    onClearFilters: () => void;
    action?: React.ReactNode;
    friends: userInfo[];
    onWorkspaceUpdated: (
        workspace: Workspace,
        collaborators: userInfo[],
    ) => void;
    onWorkspaceDeleted: (workspaceId: string) => void;
};

const WorkspaceLists = ({
    upcoming,
    previous,
    feedbackDue,
    usersMap,
    collaborators,
    filters,
    hasActiveFilters,
    countSlots,
    onChangeSearch,
    onChangeCollaboratorIds,
    onClearFilters,
    action,
    friends,
    onWorkspaceUpdated,
    onWorkspaceDeleted,
}: WorkspaceListsProps) => {
    const [activeTab, setActiveTab] = useState<TabId>("upcoming");

    // Bucket-tagged so the "All" tab can carry both sets in one list.
    const upcomingRows = useMemo<WorkspaceRow[]>(
        () => upcoming.map((w) => ({ workspace: w, bucket: "upcoming" })),
        [upcoming],
    );
    const previousRows = useMemo<WorkspaceRow[]>(
        () => previous.map((w) => ({ workspace: w, bucket: "previous" })),
        [previous],
    );

    const rowsByTab: Record<TabId, WorkspaceRow[]> = {
        upcoming: upcomingRows,
        previous: previousRows,
        all: [...upcomingRows, ...previousRows],
    };

    const tabs: WorkspaceTab[] = [
        { id: "upcoming", label: "Upcoming", count: upcomingRows.length },
        {
            id: "previous",
            label: "Previous",
            count: previousRows.length,
            alert: feedbackDue ? "Feedback needed" : undefined,
        },
        { id: "all", label: "All", count: rowsByTab.all.length },
    ];

    const controls = (
        <WorkspaceControls
            tabs={tabs}
            activeTab={activeTab}
            onChangeTab={setActiveTab}
            collaborators={collaborators}
            filters={filters}
            hasActiveFilters={hasActiveFilters}
            countSlots={countSlots}
            onChangeSearch={onChangeSearch}
            onChangeCollaboratorIds={onChangeCollaboratorIds}
            onClearFilters={onClearFilters}
            action={action}
        />
    );

    return (
        <div className="w-full min-w-0 h-fit">
            <div className="flex flex-col gap-4 md:hidden">
                {controls}
                <WorkspaceList
                    rows={rowsByTab[activeTab]}
                    usersMap={usersMap}
                    friends={friends}
                    onWorkspaceUpdated={onWorkspaceUpdated}
                    onWorkspaceDeleted={onWorkspaceDeleted}
                />
            </div>
            <div className="hidden md:block">
                <WorkspaceTable
                    rows={rowsByTab[activeTab]}
                    columns={
                        activeTab === "upcoming"
                            ? UPCOMING_TABLE_COLUMNS
                            : WORKSPACE_TABLE_COLUMNS
                    }
                    usersMap={usersMap}
                    friends={friends}
                    toolbar={controls}
                    onWorkspaceUpdated={onWorkspaceUpdated}
                    onWorkspaceDeleted={onWorkspaceDeleted}
                />
            </div>
        </div>
    );
};

export default WorkspaceLists;
