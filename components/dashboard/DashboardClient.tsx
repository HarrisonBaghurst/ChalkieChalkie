"use client";

import { useMemo } from "react";
import { useUser } from "@clerk/nextjs";
import { UserRole } from "@/types/userTypes";
import {
    applyDashboardFilters,
    EMPTY_DASHBOARD_FILTERS,
    hasActiveDashboardFilters,
} from "@/lib/dashboardFilters";
import { isHost } from "@/lib/workspaceHost";
import { CollapseState } from "@/lib/sidebarCookie";
import { TableDensity } from "@/lib/tableDensityCookie";
import { ChecklistCounts, showChecklist } from "@/lib/gettingStarted";
import { resolveUsageWarning } from "@/lib/planUsage";
import type { DashboardTestData } from "@/lib/dashboardTestData";
import { LinkRole } from "@/types/linkTypes";
import { PlanId } from "@/types/planTypes";
import { UserRoleProvider } from "@/hooks/useUserRole";
import {
    EntitlementsProvider,
    type EntitlementsState,
} from "@/hooks/useEntitlements";
import { UsualTimesProvider } from "@/hooks/useUsualTimes";
import { useDashboardWorkspaces } from "@/hooks/useDashboardWorkspaces";
import { useDashboardFilters } from "@/hooks/useDashboardFilters";
import PageAction from "./PageAction";
import Sidebar from "./Sidebar";
import TabBar from "./mobile/TabBar";
import DashboardShell from "./DashboardShell";
import GettingStarted from "./GettingStarted";
import DashboardHero from "./DashboardHero";
import WorkspaceLists from "./WorkspaceLists";
import { digitSlotsFor } from "./FixedDigits";
import DashboardSkeleton from "./skeletons/DashboardSkeleton";

type DashboardClientProps = {
    // Server-resolved, so the role-gated sidebar is right on first paint.
    role?: UserRole;
    plan?: EntitlementsState;
    planId?: PlanId | null;
    sidebarCollapsed?: CollapseState;
    tableDensity?: TableDensity;
    testData?: DashboardTestData;
};

const NO_PLAN: EntitlementsState = {
    entitlements: null,
    usage: null,
    linkedStudents: null,
};

// TODO(refactor): duplicates the fetching and snake_case mapping in
// components/Workspaces.tsx; extract a shared API client.
const DashboardClient = ({
    role: serverRole,
    plan = NO_PLAN,
    planId,
    sidebarCollapsed,
    tableDensity,
    testData,
}: DashboardClientProps = {}) => {
    const { isLoaded, user } = useUser();
    const role = serverRole ?? "student";

    const {
        workspaces,
        friends,
        loading,
        usersMap,
        usualTimes,
        upcomingAll,
        previousAll,
        collaborators,
        handleCreated,
        handleUpdated,
        handleDeleted,
    } = useDashboardWorkspaces(testData);

    const [filters, setFilters] = useDashboardFilters();

    const upcomingFiltered = useMemo(
        () => applyDashboardFilters(upcomingAll, filters, "asc"),
        [upcomingAll, filters],
    );

    const previousFiltered = useMemo(
        () => applyDashboardFilters(previousAll, filters, "desc"),
        [previousAll, filters],
    );

    const activeFilters = hasActiveDashboardFilters(filters);

    const feedbackDue =
        role === "tutor" &&
        !!user &&
        previousAll.some((w) => isHost(user.id, w) && !w.feedback);

    const checklistCounts: ChecklistCounts = {
        linkCount: friends.length,
        workspaceCount: workspaces.length,
        startedCount: previousAll.length,
        hasPlan: !!planId,
    };

    const checklistRole: LinkRole = role === "tutor" ? "tutor" : "student";

    const ready = !loading && isLoaded;

    const onboarding =
        ready && role !== "admin" && showChecklist(checklistCounts);

    const nextWorkspace = upcomingAll.find((w) => !!w.startTime) ?? null;

    const usageWarning =
        role === "tutor" && plan.entitlements
            ? resolveUsageWarning(
                  plan.entitlements,
                  plan.usage,
                  plan.linkedStudents,
              )
            : null;

    const shell = (
        <DashboardShell
            crumbs={[{ label: "Dashboard" }]}
            initialCollapsed={sidebarCollapsed}
            initialDensity={tableDensity}
            sidebar={
                <Sidebar role={serverRole} />
            }
            bottomBar={
                <TabBar
                    friends={friends}
                    onCreated={handleCreated}
                    role={serverRole}
                />
            }
        >
            <DashboardHero
                ready={ready}
                role={role}
                firstName={user?.firstName ?? null}
                workspace={nextWorkspace}
                usersMap={usersMap}
                viewerId={user?.id}
                warning={usageWarning}
            />
            {onboarding && (
                <GettingStarted
                    role={checklistRole}
                    surface="dashboard"
                    counts={checklistCounts}
                />
            )}
            {!ready ? (
                <DashboardSkeleton />
            ) : (
                <>
                    <WorkspaceLists
                        upcoming={upcomingFiltered}
                        previous={previousFiltered}
                        feedbackDue={feedbackDue}
                        usersMap={usersMap}
                        collaborators={collaborators}
                        filters={filters}
                        hasActiveFilters={activeFilters}
                        countSlots={digitSlotsFor(
                            upcomingAll.length + previousAll.length,
                        )}
                        onChangeSearch={(search) =>
                            setFilters((f) => ({ ...f, search }))
                        }
                        onChangeCollaboratorIds={(collaboratorIds) =>
                            setFilters((f) => ({ ...f, collaboratorIds }))
                        }
                        onClearFilters={() =>
                            setFilters(EMPTY_DASHBOARD_FILTERS)
                        }
                        action={
                            <PageAction
                                friends={friends}
                                onCreated={handleCreated}
                                role={serverRole}
                            />
                        }
                        friends={friends}
                        onWorkspaceUpdated={handleUpdated}
                        onWorkspaceDeleted={handleDeleted}
                    />
                </>
            )}
        </DashboardShell>
    );

    return (
        <UserRoleProvider value={role}>
            <EntitlementsProvider value={plan}>
                <UsualTimesProvider value={usualTimes}>{shell}</UsualTimesProvider>
            </EntitlementsProvider>
        </UserRoleProvider>
    );
};

export default DashboardClient;
