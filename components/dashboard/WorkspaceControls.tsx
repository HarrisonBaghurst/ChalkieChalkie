"use client";

import { ReactNode } from "react";
import Filters from "./Filters";
import DensityMenu from "./DensityMenu";
import FixedDigits from "./FixedDigits";
import ClearFiltersButton from "./ClearFiltersButton";
import SearchField from "./SearchField";
import FiltersSheet from "./mobile/FiltersSheet";
import { TOOLBAR_CONTROL_HEIGHT } from "./toolbarControl";
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { userInfo } from "@/types/userTypes";
import { DashboardFilterState } from "@/lib/dashboardFilters";
import { cn } from "@/lib/utils";

export type TabId = "upcoming" | "previous" | "all";

export type WorkspaceTab = {
    id: TabId;
    label: string;
    count: number;
    alert?: string;
};

type WorkspaceControlsProps = {
    tabs: WorkspaceTab[];
    activeTab: TabId;
    onChangeTab: (id: TabId) => void;
    collaborators: userInfo[];
    filters: DashboardFilterState;
    hasActiveFilters: boolean;
    countSlots: number;
    onChangeSearch: (search: string) => void;
    onChangeCollaboratorIds: (ids: string[]) => void;
    onClearFilters: () => void;
    action?: ReactNode;
};

const WorkspaceControls = ({
    tabs,
    activeTab,
    onChangeTab,
    collaborators,
    filters,
    hasActiveFilters,
    countSlots,
    onChangeSearch,
    onChangeCollaboratorIds,
    onClearFilters,
    action,
}: WorkspaceControlsProps) => {
    return (
        <div className="flex flex-col gap-3 md:flex-row md:flex-wrap md:items-center md:justify-between md:gap-4">
            <div className="flex flex-col gap-3 md:flex-row md:items-center">
                <Tabs
                    value={activeTab}
                    onValueChange={(id) => onChangeTab(id as TabId)}
                    className="w-full md:w-auto"
                >
                    <TabsList
                        className={cn(
                            "w-full md:w-fit",
                            TOOLBAR_CONTROL_HEIGHT,
                        )}
                    >
                        {tabs.map((tab) => (
                            <TabsTrigger
                                key={tab.id}
                                value={tab.id}
                                className="h-full border-border/40"
                            >
                                <span className="text-small">{tab.label}</span>
                                {tab.alert && (
                                    <>
                                        <span
                                            aria-hidden
                                            className="absolute -top-0.5 -right-0.5 size-2 rounded-full bg-amber-400"
                                        />
                                        <span className="sr-only">
                                            {tab.alert}
                                        </span>
                                    </>
                                )}
                                <FixedDigits
                                    value={tab.count}
                                    slots={countSlots}
                                    className="text-small text-foreground-third [[data-state=active]>&]:text-foreground-second"
                                />
                            </TabsTrigger>
                        ))}
                    </TabsList>
                </Tabs>
                <SearchField
                    value={filters.search}
                    onChange={onChangeSearch}
                    placeholder="Search sessions..."
                    className="w-full md:w-fit"
                />
                <div className="md:hidden">
                    <FiltersSheet
                        collaborators={collaborators}
                        selectedIds={filters.collaboratorIds}
                        onChange={onChangeCollaboratorIds}
                        hasActiveFilters={hasActiveFilters}
                        onClearFilters={onClearFilters}
                    />
                </div>
                <div className="hidden md:flex md:items-center md:gap-3">
                    <Filters
                        collaborators={collaborators}
                        selectedIds={filters.collaboratorIds}
                        onChange={onChangeCollaboratorIds}
                    />
                    <ClearFiltersButton
                        visible={hasActiveFilters}
                        onClear={onClearFilters}
                    />
                </div>
            </div>
            <div className="hidden md:flex md:items-center md:gap-3">
                <DensityMenu />
                {action}
            </div>
        </div>
    );
};

export default WorkspaceControls;
