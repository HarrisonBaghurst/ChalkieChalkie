"use client";

import Image from "next/image";
import Link from "next/link";
import { cn } from "@/lib/utils";
import { formatSessionTime, formatTimeUntil } from "@/lib/textUtils";
import { pickCounterparty } from "@/lib/dashboardCounterparty";
import { isHost } from "@/lib/workspaceHost";
import { joinDenialLabel } from "@/lib/workspaceLifecycle";
import { UsageWarning } from "@/lib/planUsage";
import { useNow } from "@/hooks/useNow";
import { useJoinWorkspace } from "@/hooks/useJoinWorkspace";
import { userInfo, UserRole, Workspace } from "@/types/userTypes";
import Skeleton from "@/components/ui/Skeleton";
import UserAvatar from "@/components/UserAvatar";
import JoinWorkspaceButton from "./JoinWorkspaceButton";

type DashboardHeroProps = {
    ready: boolean;
    role: UserRole;
    firstName: string | null;
    workspace: Workspace | null;
    usersMap: Record<string, userInfo>;
    viewerId: string | undefined;
    warning: UsageWarning | null;
};

const greetingFor = (hour: number): string => {
    if (hour < 12) return "Good morning";
    if (hour < 18) return "Good afternoon";
    return "Good evening";
};

const fullName = (person: userInfo): string =>
    [person.firstName, person.lastName].filter(Boolean).join(" ");

const Lesson = ({
    workspace,
    usersMap,
    viewerId,
}: {
    workspace: Workspace;
    usersMap: Record<string, userInfo>;
    viewerId: string | undefined;
}) => {
    const now = useNow();
    const counterparty = pickCounterparty(workspace, usersMap, viewerId);
    const viewerIsHost = !!viewerId && isHost(viewerId, workspace);
    const { join, dialog } = useJoinWorkspace(workspace, viewerIsHost, now);

    const denial = joinDenialLabel(workspace, viewerIsHost, now);
    const until = formatTimeUntil(workspace.startTime, now);

    return (
        <>
            <div className="flex min-w-0 items-start gap-4">
                {counterparty ? (
                    <UserAvatar
                        user={counterparty}
                        size="lg"
                        className="size-14 shrink-0"
                    />
                ) : (
                    <div className="size-14 shrink-0 rounded-full bg-foreground-third/40" />
                )}
                <div className="flex min-w-0 flex-col gap-1">
                    {until && (
                        <p
                            suppressHydrationWarning
                            className="text-caption text-foreground"
                        >
                            {until === "now"
                                ? "Starting now"
                                : until.charAt(0).toUpperCase() + until.slice(1)}
                        </p>
                    )}
                    <p
                        suppressHydrationWarning
                        className="text-heading font-poppins-bold text-foreground"
                    >
                        {formatSessionTime(workspace.startTime)}
                    </p>
                    <p className="truncate text-body text-foreground">
                        {workspace.title}
                        {counterparty && ` with ${fullName(counterparty)}`}
                    </p>
                </div>
            </div>

            <p className="text-caption text-foreground-second md:hidden">
                Open Chalkie Chalkie on a computer to join this workspace.
            </p>

            <div className="hidden shrink-0 md:block">
                <JoinWorkspaceButton
                    denial={denial}
                    onJoin={join}
                />
            </div>

            {dialog}
        </>
    );
};

const Empty = ({ role }: { role: UserRole }) => {
    if (role === "tutor") {
        return (
            <div className="flex flex-col gap-1">
                <p className="text-heading font-poppins-bold text-foreground">
                    No lessons scheduled
                </p>
                <p className="text-body text-foreground-second">
                    Schedule one and it will appear here.
                </p>
            </div>
        );
    }

    return (
        <div className="flex flex-col gap-1">
            <p className="text-heading font-poppins-bold text-foreground">
                Nothing booked yet
            </p>
            <p className="text-body text-foreground-second">
                Your tutor hasn&apos;t booked your next lesson yet.
            </p>
        </div>
    );
};

const Warning = ({ warning }: { warning: UsageWarning }) => (
    <div className="flex flex-wrap items-center gap-x-3 gap-y-2">
        <p
            className={cn(
                "text-caption",
                warning.atLimit ? "text-destructive" : "text-foreground",
            )}
        >
            {warning.text}
        </p>
        <Link
            href="/dashboard/settings"
            className="text-caption text-foreground underline underline-offset-4"
        >
            See usage
        </Link>
    </div>
);

const DashboardHero = ({
    ready,
    role,
    firstName,
    workspace,
    usersMap,
    viewerId,
    warning,
}: DashboardHeroProps) => {
    const now = useNow();
    const greeting = greetingFor(new Date(now).getHours());

    const strip = warning ? <Warning warning={warning} /> : null;

    return (
        <section className="relative isolate flex min-h-72 w-full shrink-0 flex-col overflow-clip radius-surface border border-foreground/30 md:h-72">
            <Image
                src="/imgs/shader-gradient.webp"
                alt=""
                fill
                priority
                sizes="100vw"
                className="-z-10 object-cover rotate-180"
            />
            <div
                aria-hidden
                className="absolute inset-0 -z-10 grid-paper [--paper-line:color-mix(in_oklab,var(--foreground)_20%,transparent)]"
            />
            <div
                aria-hidden
                className="absolute inset-0 -z-10 bg-linear-to-r from-brand via-brand/50 to-transparent mix-blend-multiply"
            />
            <div
                aria-hidden
                className="absolute inset-0 -z-10 bg-linear-to-r from-[color-mix(in_oklab,var(--brand)_25%,var(--background))]/70 via-[color-mix(in_oklab,var(--brand)_25%,var(--background))]/30 via-35% to-transparent to-60%"
            />

            <div className="flex flex-1 flex-col gap-6 p-6 md:p-8">
                {ready ? (
                    <p
                        suppressHydrationWarning
                        className="text-title font-semibold text-foreground"
                    >
                        {firstName ? `${greeting}, ${firstName}` : greeting}
                    </p>
                ) : (
                    <Skeleton className="h-7 w-56 max-w-full" />
                )}

                <div className="flex flex-1 flex-col justify-end gap-6 md:flex-row md:items-end md:justify-between">
                    {!ready ? (
                        <div className="flex items-center gap-4">
                            <Skeleton className="size-14 rounded-full" />
                            <div className="flex flex-col gap-2">
                                <Skeleton className="h-4 w-28" />
                                <Skeleton className="h-7 w-48 max-w-full" />
                                <Skeleton className="h-4 w-40 max-w-full" />
                            </div>
                        </div>
                    ) : role === "admin" ? null : workspace ? (
                        <Lesson
                            workspace={workspace}
                            usersMap={usersMap}
                            viewerId={viewerId}
                        />
                    ) : (
                        <Empty role={role} />
                    )}
                </div>

                {ready && strip && (
                    <div className="border-t border-foreground/20 pt-4">
                        {strip}
                    </div>
                )}
            </div>
        </section>
    );
};

export default DashboardHero;
