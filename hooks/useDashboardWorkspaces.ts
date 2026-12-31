"use client";

import { useEffect, useMemo, useState } from "react";
import { useUser } from "@clerk/nextjs";
import { toast } from "sonner";
import { userInfo, Workspace } from "@/types/userTypes";
import { DASHBOARD_GRACE_MS } from "@/lib/dashboardFilters";
import { isHost } from "@/lib/workspaceHost";
import { mapRoomRow, type RoomRow } from "@/lib/workspaceMapping";
import { usualStartTimes } from "@/lib/usualTimes";
import type { DashboardTestData } from "@/lib/dashboardTestData";
import { useNow } from "@/hooks/useNow";

export const useDashboardWorkspaces = (testData?: DashboardTestData) => {
    const { isLoaded, isSignedIn } = useUser();

    const [workspaces, setWorkspaces] = useState<Workspace[]>(
        testData?.workspaces ?? [],
    );
    const [usersInfo, setUsersInfo] = useState<userInfo[]>(
        testData?.users ?? [],
    );
    const [friends, setFriends] = useState<userInfo[]>([]);
    const [loading, setLoading] = useState(!testData);

    const now = useNow();

    const mergeUsers = (incoming: userInfo[]) => {
        setUsersInfo((prev) => {
            const byId = new Map(prev.map((u) => [u.id, u]));
            incoming.forEach((u) => byId.set(u.id, u));
            return Array.from(byId.values());
        });
    };

    useEffect(() => {
        if (!isLoaded || !isSignedIn) return;
        if (testData) return;

        const fetchFriends = async () => {
            try {
                const res = await fetch(
                    `${process.env.NEXT_PUBLIC_APP_URL}/api/users/friends`,
                );
                if (!res.ok) {
                    console.error("Failed to fetch friends");
                    return;
                }
                const data = await res.json();
                const fetched: userInfo[] = data.friends ?? [];
                setFriends(fetched);
                mergeUsers(fetched);
            } catch (err) {
                console.error(err);
            }
        };

        const fetchAll = async () => {
            try {
                const res = await fetch(
                    `${process.env.NEXT_PUBLIC_APP_URL}/api/users/workspaces`,
                    { cache: "no-store" },
                );
                if (!res.ok) {
                    toast.error("Failed to fetch workspaces.", {
                        description: "Please reload the page and try again.",
                    });
                    return;
                }

                const raw: RoomRow[] = await res.json();
                setWorkspaces(raw.map(mapRoomRow));

                const ids = new Set<string>();
                raw.forEach((ws) => {
                    if (ws.host_id) ids.add(ws.host_id);
                    if (Array.isArray(ws.user_ids))
                        ws.user_ids.forEach((id: string) => ids.add(id));
                });

                if (ids.size === 0) return;

                const usersRes = await fetch(
                    `${process.env.NEXT_PUBLIC_APP_URL}/api/users/batch`,
                    {
                        method: "POST",
                        headers: { "Content-Type": "application/json" },
                        body: JSON.stringify({ userIds: Array.from(ids) }),
                    },
                );
                if (!usersRes.ok) {
                    toast.error("Failed to fetch users.", {
                        description: "Please reload the page and try again.",
                    });
                    return;
                }

                const usersData = await usersRes.json();
                setUsersInfo(usersData.users ?? []);
            } catch (err) {
                console.error(err);
            }
        };

        const load = async () => {
            try {
                await Promise.all([fetchFriends(), fetchAll()]);
            } finally {
                setLoading(false);
            }
        };

        load();
    }, [isLoaded, isSignedIn, testData]);

    const usualTimes = useMemo(
        () => usualStartTimes(workspaces),
        [workspaces],
    );

    const usersMap = useMemo(
        () => Object.fromEntries(usersInfo.map((u) => [u.id, u])),
        [usersInfo],
    );

    const cutoff = now - DASHBOARD_GRACE_MS;

    const upcomingAll = useMemo(
        () =>
            workspaces
                .filter((w) => {
                    if (!w.startTime) return true;
                    const t = new Date(w.startTime).getTime();
                    if (Number.isNaN(t)) return true;
                    return t >= cutoff;
                })
                .sort((a, b) => {
                    const aT = a.startTime
                        ? new Date(a.startTime).getTime()
                        : NaN;
                    const bT = b.startTime
                        ? new Date(b.startTime).getTime()
                        : NaN;
                    const aValid = !Number.isNaN(aT);
                    const bValid = !Number.isNaN(bT);
                    if (aValid && !bValid) return -1;
                    if (!aValid && bValid) return 1;
                    if (!aValid && !bValid) return 0;
                    return aT - bT;
                }),
        [workspaces, cutoff],
    );

    const previousAll = useMemo(
        () =>
            workspaces.filter((w) => {
                if (!w.startTime) return false;
                const t = new Date(w.startTime).getTime();
                return !Number.isNaN(t) && t < cutoff;
            }),
        [workspaces, cutoff],
    );

    const collaborators = useMemo(() => {
        const seen = new Set<string>(friends.map((f) => f.id));
        const result: userInfo[] = [...friends];
        [...upcomingAll, ...previousAll].forEach((w) => {
            w.collaboratorIds?.forEach((id) => {
                if (isHost(id, w)) return;
                if (seen.has(id)) return;
                const u = usersMap[id];
                if (!u) return;
                seen.add(id);
                result.push(u);
            });
        });
        return result;
    }, [friends, upcomingAll, previousAll, usersMap]);

    const handleCreated = (ws: Workspace, collaborators: userInfo[]) => {
        setWorkspaces((prev) => [...prev, ws]);
        mergeUsers(collaborators);
    };

    const handleUpdated = (ws: Workspace, collaborators: userInfo[]) => {
        setWorkspaces((prev) => prev.map((w) => (w.id === ws.id ? ws : w)));
        mergeUsers(collaborators);
    };

    const handleDeleted = (id: string) => {
        setWorkspaces((prev) => prev.filter((w) => w.id !== id));
    };

    return {
        workspaces,
        friends,
        loading,
        now,
        cutoff,
        usersMap,
        usualTimes,
        upcomingAll,
        previousAll,
        collaborators,
        handleCreated,
        handleUpdated,
        handleDeleted,
    };
};
