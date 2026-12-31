import { clerkClient } from "@clerk/nextjs/server";
import testWorkspaces from "@/data/testWorkspaces.json";
import { userInfo, Workspace } from "@/types/userTypes";
import { scheduleWindow } from "@/lib/workspaceLifecycle";

export type DashboardTestData = {
    workspaces: Workspace[];
    users: userInfo[];
};

const TEST_LIMITS = {
    leadMs: 60 * 60 * 1000,
    retentionMs: 14 * 24 * 60 * 60 * 1000,
};

export const loadDashboardTestData = async (
    logTag: string,
): Promise<DashboardTestData | undefined> => {
    if (process.env.ENVIRONMENT !== "testing") return undefined;

    const upcoming: Workspace[] = testWorkspaces.upcomingLessons.map(
        (lesson) => ({
            id: lesson.id,
            title: lesson.title,
            description: lesson.description,
            host: lesson.host,
            collaboratorIds: lesson.collaboratorIds,
            startTime: lesson.startTime,
            ...scheduleWindow(lesson.startTime, TEST_LIMITS),
            openedAt: null,
            lastActivity: lesson.lastActivity,
        }),
    );
    const past: Workspace[] = testWorkspaces.pastLessons.map((lesson) => ({
        id: lesson.id,
        title: lesson.title,
        description: lesson.description,
        host: lesson.host,
        collaboratorIds: lesson.collaboratorIds,
        startTime: lesson.startTime,
        ...scheduleWindow(lesson.startTime, TEST_LIMITS),
        openedAt: lesson.startTime,
        lastActivity: lesson.lastActivity,
        feedback: lesson.feedback,
    }));
    const workspaces: Workspace[] = [...upcoming, ...past];

    let users: userInfo[] = testWorkspaces.users;
    const ids = testWorkspaces.users.map((u) => u.id);
    if (ids.length > 0) {
        try {
            const client = await clerkClient();
            const response = await client.users.getUserList({
                userId: ids,
                limit: ids.length,
            });
            const byId = new Map(response.data.map((u) => [u.id, u]));
            users = testWorkspaces.users.map((u) => {
                const c = byId.get(u.id);
                if (!c) return u;
                return {
                    id: c.id,
                    firstName: c.firstName ?? u.firstName,
                    lastName: c.lastName ?? u.lastName,
                    email: c.emailAddresses[0]?.emailAddress ?? u.email,
                };
            });
        } catch (err) {
            console.error(`[${logTag}] failed to enrich test users from Clerk`, err);
        }
    }

    return { workspaces, users };
};
