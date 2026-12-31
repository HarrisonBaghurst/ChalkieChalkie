"use client";

import { useMemo } from "react";
import { useUser } from "@clerk/nextjs";
import { userInfo, Workspace } from "@/types/userTypes";
import { cn } from "@/lib/utils";
import { pickCounterparties } from "@/lib/dashboardCounterparty";
import { getFullName, UNNAMED_USER } from "@/lib/userColour";
import { formatClockTime } from "@/lib/calendarMonth";
import {
    useWorkspaceDetails,
    type WorkspaceBucket,
} from "@/hooks/useWorkspaceDetails";
import UserAvatar from "@/components/UserAvatar";

export const CALENDAR_LESSON_ATTR = "data-calendar-lesson";

type CalendarLessonProps = {
    workspace: Workspace;
    bucket: WorkspaceBucket;
    dimmed: boolean;
    usersMap: Record<string, userInfo>;
    friends: userInfo[];
    onUpdated: (workspace: Workspace, collaborators: userInfo[]) => void;
    onDeleted: (workspaceId: string) => void;
};

const CalendarLesson = ({
    workspace,
    bucket,
    dimmed,
    usersMap,
    friends,
    onUpdated,
    onDeleted,
}: CalendarLessonProps) => {
    const { user } = useUser();
    const { openSheet, overlays } = useWorkspaceDetails({
        workspace,
        bucket,
        usersMap,
        friends,
        onUpdated,
        onDeleted,
    });

    const counterparty = useMemo(
        () => pickCounterparties(workspace, usersMap, user?.id)[0],
        [workspace, usersMap, user?.id],
    );
    const name = counterparty
        ? getFullName(counterparty) || UNNAMED_USER
        : "No one yet";
    const title = workspace.title || "Untitled workspace";
    const time = workspace.startTime
        ? formatClockTime(workspace.startTime)
        : "";

    return (
        <>
            <div
                {...{ [CALENDAR_LESSON_ATTR]: "" }}
                role="button"
                tabIndex={0}
                aria-label={`${title} at ${time} with ${name}`}
                onClick={openSheet}
                onKeyDown={(e) => {
                    if (e.target !== e.currentTarget) return;
                    if (e.key === "Enter" || e.key === " ") {
                        e.preventDefault();
                        openSheet();
                    }
                }}
                className="flex w-full min-w-0 shrink-0 cursor-pointer flex-col gap-0.5 radius-tag px-1.5 py-1 transition-colors outline-none hover:bg-foreground/5 focus-visible:bg-foreground/5 focus-visible:ring-2 focus-visible:ring-ring/50"
            >
                <div className="flex min-w-0 items-center gap-1.5">
                    {counterparty ? (
                        <UserAvatar
                            user={counterparty}
                            size="sm"
                            className={cn(
                                "size-4 shrink-0",
                                dimmed && "opacity-50",
                            )}
                        />
                    ) : (
                        <div className="size-4 shrink-0 radius-tag bg-foreground-third/40" />
                    )}
                    <span
                        className={cn(
                            "truncate text-caption font-poppins-bold",
                            dimmed || !counterparty
                                ? "text-foreground-third"
                                : "text-foreground",
                        )}
                    >
                        {name}
                    </span>
                </div>
                <span
                    className={cn(
                        "flex min-w-0 gap-1 pl-5.5 text-caption",
                        dimmed
                            ? "text-foreground-third"
                            : "text-foreground-second",
                    )}
                >
                    <span className="truncate">{title}</span>
                    <span
                        className="shrink-0 whitespace-nowrap"
                        suppressHydrationWarning
                    >
                        at {time}
                    </span>
                </span>
            </div>
            {overlays}
        </>
    );
};

export default CalendarLesson;
