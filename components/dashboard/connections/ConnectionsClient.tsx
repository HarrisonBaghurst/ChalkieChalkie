"use client";

import { useEffect, useState } from "react";
import { useUser } from "@clerk/nextjs";
import { toast } from "sonner";
import { UserRoleProvider } from "@/hooks/useUserRole";
import { CollapseState } from "@/lib/sidebarCookie";
import { TableDensity } from "@/lib/tableDensityCookie";
import { DASHBOARD_GRACE_MS } from "@/lib/dashboardFilters";
import { mapRoomRow, type RoomRow } from "@/lib/workspaceMapping";
import { ChecklistCounts, resolvePresentation } from "@/lib/gettingStarted";
import { LinkRole, LinkSummary } from "@/types/linkTypes";
import { UserRole } from "@/types/userTypes";
import DashboardShell from "../DashboardShell";
import Sidebar from "../Sidebar";
import TabBar from "../mobile/TabBar";
import GettingStarted, { GettingStartedTakeover } from "../GettingStarted";
import ConnectionsList from "../mobile/ConnectionsList";
import ConnectionsSkeleton from "../skeletons/ConnectionsSkeleton";
import ConnectionsTable from "./ConnectionsTable";
import PageAction from "../PageAction";
import DensityMenu from "../DensityMenu";

type ConnectionsClientProps = {
    // Server-resolved, so the heading doesn't flash before Clerk hydrates.
    role?: UserRole;
    linkedStudentsLimit?: number | null;
    hasPlan?: boolean;
    sidebarCollapsed?: CollapseState;
    tableDensity?: TableDensity;
};

// No ENVIRONMENT=testing fixture path here — this always hits the live API.
const ConnectionsClient = ({
    role: serverRole,
    linkedStudentsLimit,
    hasPlan = false,
    sidebarCollapsed,
    tableDensity,
}: ConnectionsClientProps) => {
    const { isLoaded, isSignedIn } = useUser();
    const role = serverRole ?? "student";
    const roleKnown = !!serverRole || isLoaded;

    const [links, setLinks] = useState<LinkSummary[]>([]);
    const [workspaceCount, setWorkspaceCount] = useState(0);
    const [startedCount, setStartedCount] = useState(0);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        if (!isLoaded || !isSignedIn) return;

        const fetchLinks = async () => {
            try {
                const res = await fetch(
                    `${process.env.NEXT_PUBLIC_APP_URL}/api/links`,
                    { cache: "no-store" },
                );
                if (!res.ok) {
                    toast.error("Failed to fetch connections.", {
                        description: "Please reload the page and try again.",
                    });
                    return;
                }
                const data = await res.json();
                setLinks(data.links ?? []);
            } catch (err) {
                console.error(err);
            }
        };

        const fetchWorkspaceCounts = async () => {
            try {
                const res = await fetch(
                    `${process.env.NEXT_PUBLIC_APP_URL}/api/users/workspaces`,
                    { cache: "no-store" },
                );
                if (!res.ok) return;

                const raw: RoomRow[] = await res.json();
                const workspaces = raw.map(mapRoomRow);
                const cutoff = Date.now() - DASHBOARD_GRACE_MS;

                setWorkspaceCount(workspaces.length);
                setStartedCount(
                    workspaces.filter((w) => {
                        if (!w.startTime) return false;
                        const t = new Date(w.startTime).getTime();
                        return !Number.isNaN(t) && t < cutoff;
                    }).length,
                );
            } catch (err) {
                console.error(err);
            }
        };

        const load = async () => {
            try {
                await Promise.all([fetchLinks(), fetchWorkspaceCounts()]);
            } finally {
                setLoading(false);
            }
        };

        load();
    }, [isLoaded, isSignedIn]);

    const handleLinked = (link: LinkSummary) => {
        setLinks((prev) => [
            link,
            ...prev.filter((l) => l.linkId !== link.linkId),
        ]);
    };

    const handleRemove = async (linkId: string) => {
        const previous = links;
        setLinks((prev) => prev.filter((l) => l.linkId !== linkId));

        try {
            const res = await fetch(
                `${process.env.NEXT_PUBLIC_APP_URL}/api/links/${linkId}`,
                { method: "DELETE" },
            );
            if (!res.ok) {
                setLinks(previous);
                toast.error("Failed to remove link.", {
                    description: "Please try again.",
                });
                return;
            }
            toast.success("Link removed.");
        } catch (err) {
            console.error(err);
            setLinks(previous);
            toast.error("Something went wrong.");
        }
    };

    const handleToggleActive = async (linkId: string, active: boolean) => {
        const previous = links;
        setLinks((prev) =>
            prev.map((l) => (l.linkId === linkId ? { ...l, active } : l)),
        );

        try {
            const res = await fetch(
                `${process.env.NEXT_PUBLIC_APP_URL}/api/links/${linkId}`,
                {
                    method: "PATCH",
                    headers: { "Content-Type": "application/json" },
                    body: JSON.stringify({ active }),
                },
            );
            if (!res.ok) {
                setLinks(previous);
                const body = await res.json().catch(() => null);
                toast.error(
                    body?.error ?? "Failed to update this connection.",
                );
                return;
            }
            toast.success(
                active
                    ? "Connection reactivated."
                    : "Connection deactivated.",
            );
        } catch (err) {
            console.error(err);
            setLinks(previous);
            toast.error("Something went wrong.");
        }
    };

    const linkRole: LinkRole = role === "tutor" ? "tutor" : "student";

    const inactiveCount = links.filter((l) => !l.active).length;
    const showCapNotice =
        role === "tutor" &&
        inactiveCount > 0 &&
        linkedStudentsLimit !== null &&
        linkedStudentsLimit !== undefined;

    const heading =
        role === "tutor"
            ? "Students"
            : role === "student"
              ? "Tutors"
              : "Connections";

    // The API 403s admins from every /api/links route, so show a panel rather
    // than a table they could never populate.
    const isUnsupportedRole = roleKnown && role === "admin";

    const checklistCounts: ChecklistCounts = {
        linkCount: links.length,
        workspaceCount,
        startedCount,
        hasPlan,
    };

    const presentation = isUnsupportedRole
        ? "hidden"
        : resolvePresentation("connections", checklistCounts);

    const ready = !loading && isLoaded;

    return (
        <UserRoleProvider value={role}>
            <DashboardShell
                crumbs={[
                    { label: "Dashboard", href: "/dashboard" },
                    { label: heading },
                ]}
                initialCollapsed={sidebarCollapsed}
                initialDensity={tableDensity}
                sidebar={
                    <Sidebar role={serverRole} />
                }
                bottomBar={
                    <TabBar role={serverRole} onLinked={handleLinked} />
                }
                overlay={
                    ready && presentation === "page" ? (
                        <GettingStartedTakeover
                            role={linkRole}
                            surface="connections"
                            counts={checklistCounts}
                        />
                    ) : null
                }
            >
                {!ready ? (
                    <ConnectionsSkeleton />
                ) : isUnsupportedRole ? (
                    <div className="radius-surface border border-foreground-third/15 bg-card-background px-4 py-3">
                        <p className="text-small text-foreground-second">
                            Connections are for tutors and students.
                        </p>
                    </div>
                ) : (
                    <>
                        {presentation === "card" && (
                            <GettingStarted
                                role={linkRole}
                                surface="connections"
                                presentation="card"
                                counts={checklistCounts}
                            />
                        )}

                        {showCapNotice && (
                            <div className="radius-surface border border-foreground-third/15 bg-card-background px-4 py-3">
                                <p className="text-small font-poppins-bold text-foreground">
                                    {inactiveCount} connection
                                    {inactiveCount === 1 ? " is" : "s are"} inactive
                                </p>
                                <p className="text-caption text-foreground-second">
                                    Your plan covers {linkedStudentsLimit} linked
                                    student
                                    {linkedStudentsLimit === 1 ? "" : "s"}. Inactive
                                    students stay on this list but can&apos;t join
                                    new workspaces. Remove a student to reactivate
                                    another, or upgrade to keep them all.
                                </p>
                            </div>
                        )}

                        <div className="md:hidden">
                            <ConnectionsList
                                links={links}
                                role={linkRole}
                                onRemove={handleRemove}
                                onToggleActive={
                                    role === "tutor"
                                        ? handleToggleActive
                                        : undefined
                                }
                            />
                        </div>
                        <div className="hidden md:block">
                            <ConnectionsTable
                                links={links}
                                role={linkRole}
                                onRemove={handleRemove}
                                onToggleActive={
                                    role === "tutor"
                                        ? handleToggleActive
                                        : undefined
                                }
                                toolbar={
                                    <div className="flex items-center justify-end gap-3">
                                        <DensityMenu />
                                        <PageAction
                                            role={serverRole}
                                            onLinked={handleLinked}
                                        />
                                    </div>
                                }
                            />
                        </div>
                    </>
                )}
            </DashboardShell>
        </UserRoleProvider>
    );
};

export default ConnectionsClient;
