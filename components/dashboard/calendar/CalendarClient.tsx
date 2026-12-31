"use client";

import { useMemo, useState, useSyncExternalStore } from "react";
import { useUser } from "@clerk/nextjs";
import { UserRole, Workspace } from "@/types/userTypes";
import {
    applyDashboardFilters,
    EMPTY_DASHBOARD_FILTERS,
    hasActiveDashboardFilters,
} from "@/lib/dashboardFilters";
import { CollapseState } from "@/lib/sidebarCookie";
import { TableDensity } from "@/lib/tableDensityCookie";
import { addMonths, startOfDay, startOfMonth } from "@/lib/calendarMonth";
import { scheduleHorizon } from "@/lib/workspaceLifecycle";
import type { DashboardTestData } from "@/lib/dashboardTestData";
import { UserRoleProvider } from "@/hooks/useUserRole";
import {
    EntitlementsProvider,
    type EntitlementsState,
} from "@/hooks/useEntitlements";
import { UsualTimesProvider } from "@/hooks/useUsualTimes";
import { useDashboardWorkspaces } from "@/hooks/useDashboardWorkspaces";
import { useDashboardFilters } from "@/hooks/useDashboardFilters";
import DashboardShell from "../DashboardShell";
import Sidebar from "../Sidebar";
import TabBar from "../mobile/TabBar";
import PageAction from "../PageAction";
import WorkspaceModal from "../WorkspaceModal";
import CalendarControls from "./CalendarControls";
import CalendarGrid from "./CalendarGrid";

type CalendarClientProps = {
    role?: UserRole;
    plan?: EntitlementsState;
    sidebarCollapsed?: CollapseState;
    tableDensity?: TableDensity;
    testData?: DashboardTestData;
};

const NO_PLAN: EntitlementsState = {
    entitlements: null,
    usage: null,
    linkedStudents: null,
};

const subscribeNever = () => () => {};

const CalendarClient = ({
    role: serverRole,
    plan = NO_PLAN,
    sidebarCollapsed,
    tableDensity,
    testData,
}: CalendarClientProps) => {
    const { isLoaded } = useUser();
    const role = serverRole ?? "student";

    const {
        workspaces,
        friends,
        loading,
        now,
        cutoff,
        usersMap,
        usualTimes,
        collaborators,
        handleCreated,
        handleUpdated,
        handleDeleted,
    } = useDashboardWorkspaces(testData);

    const [filters, setFilters] = useDashboardFilters();
    const [monthOffset, setMonthOffset] = useState(0);
    const [createDay, setCreateDay] = useState<Date | null>(null);

    const mounted = useSyncExternalStore(
        subscribeNever,
        () => true,
        () => false,
    );

    const ready = !loading && isLoaded;

    const scheduled = useMemo<Workspace[]>(
        () =>
            applyDashboardFilters(
                workspaces.filter((w) => !!w.startTime),
                filters,
                "asc",
            ),
        [workspaces, filters],
    );

    const today = startOfDay(new Date(now));
    const currentMonth = startOfMonth(today).getTime();
    const month = useMemo(
        () =>
            mounted ? addMonths(new Date(currentMonth), monthOffset) : null,
        [mounted, currentMonth, monthOffset],
    );
    const horizon = scheduleHorizon(now);

    const canCreateOn = (day: Date) =>
        ready && role === "tutor" && day >= today && day <= horizon;

    const shell = (
        <DashboardShell
            crumbs={[
                { label: "Dashboard", href: "/dashboard" },
                { label: "Calendar" },
            ]}
            initialCollapsed={sidebarCollapsed}
            initialDensity={tableDensity}
            sidebar={<Sidebar role={serverRole} />}
            bottomBar={<TabBar role={serverRole} />}
        >
            <p className="text-caption text-foreground-second md:hidden">
                Open Chalkie Chalkie on a computer to see your calendar.
            </p>
            <div className="hidden min-h-0 w-full min-w-0 flex-1 flex-col gap-4 md:flex">
                <CalendarControls
                    month={month}
                    showToday={monthOffset !== 0}
                    onPrevious={() => setMonthOffset((o) => o - 1)}
                    onNext={() => setMonthOffset((o) => o + 1)}
                    onToday={() => setMonthOffset(0)}
                    collaborators={collaborators}
                    filters={filters}
                    hasActiveFilters={hasActiveDashboardFilters(filters)}
                    onChangeSearch={(search) =>
                        setFilters((f) => ({ ...f, search }))
                    }
                    onChangeCollaboratorIds={(collaboratorIds) =>
                        setFilters((f) => ({ ...f, collaboratorIds }))
                    }
                    onClearFilters={() => setFilters(EMPTY_DASHBOARD_FILTERS)}
                    action={
                        <PageAction
                            friends={friends}
                            onCreated={handleCreated}
                            role={serverRole}
                        />
                    }
                />
                <CalendarGrid
                    month={month}
                    ready={ready}
                    now={now}
                    cutoff={cutoff}
                    workspaces={scheduled}
                    usersMap={usersMap}
                    friends={friends}
                    canCreateOn={canCreateOn}
                    onCreate={setCreateDay}
                    onUpdated={handleUpdated}
                    onDeleted={handleDeleted}
                />
            </div>
            {role === "tutor" && (
                <WorkspaceModal
                    open={createDay !== null}
                    mode={{ kind: "create", day: createDay ?? undefined }}
                    friends={friends}
                    onClose={() => setCreateDay(null)}
                    onSubmitted={handleCreated}
                    onDeleted={() => {}}
                />
            )}
        </DashboardShell>
    );

    return (
        <UserRoleProvider value={role}>
            <EntitlementsProvider value={plan}>
                <UsualTimesProvider value={usualTimes}>
                    {shell}
                </UsualTimesProvider>
            </EntitlementsProvider>
        </UserRoleProvider>
    );
};

export default CalendarClient;
