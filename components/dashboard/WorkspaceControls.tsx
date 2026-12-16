"use client";

import { ReactNode } from "react";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import Filters from "./Filters";
import DensityMenu from "./DensityMenu";
import FixedDigits from "./FixedDigits";
import FiltersSheet from "./mobile/FiltersSheet";
import { TOOLBAR_CONTROL_HEIGHT } from "./toolbarControl";
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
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
    const reduceMotion = useReducedMotion();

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
                <Input
                    type="text"
                    variant="control"
                    value={filters.search}
                    onChange={(e) => onChangeSearch(e.target.value)}
                    placeholder="Search sessions..."
                    className={cn("w-full md:w-56", TOOLBAR_CONTROL_HEIGHT)}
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
                    <AnimatePresence initial={false}>
                        {hasActiveFilters && (
                            <motion.div
                                key="clear-filters"
                                initial={{
                                    width: 0,
                                    opacity: 0,
                                    marginLeft: "-0.75rem",
                                    overflow: "hidden",
                                }}
                                animate={{
                                    width: "auto",
                                    opacity: 1,
                                    marginLeft: 0,
                                    transitionEnd: { overflow: "visible" },
                                }}
                                exit={{
                                    width: 0,
                                    opacity: 0,
                                    marginLeft: "-0.75rem",
                                    overflow: "hidden",
                                }}
                                transition={
                                    reduceMotion
                                        ? { duration: 0 }
                                        : {
                                              type: "tween",
                                              duration: 0.2,
                                              ease: "easeOut",
                                          }
                                }
                                className="shrink-0"
                            >
                                <Button
                                    variant="outline"
                                    onClick={onClearFilters}
                                    className={cn(
                                        "px-5 py-2 text-small",
                                        TOOLBAR_CONTROL_HEIGHT,
                                    )}
                                >
                                    Clear filters
                                </Button>
                            </motion.div>
                        )}
                    </AnimatePresence>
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
