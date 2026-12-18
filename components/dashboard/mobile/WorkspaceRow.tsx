"use client";

import React, { useMemo, useState } from "react";
import { useUser } from "@clerk/nextjs";
import { ChevronRightIcon } from "lucide-react";
import { userInfo, Workspace } from "@/types/userTypes";
import { cn } from "@/lib/utils";
import { formatSessionTime } from "@/lib/textUtils";
import { isHost } from "@/lib/workspaceHost";
import { pickCounterparty } from "@/lib/dashboardCounterparty";
import { lifecycleStatus } from "@/lib/workspaceLifecycle";
import { useUserRole } from "@/hooks/useUserRole";
import { useNow } from "@/hooks/useNow";
import UserAvatar from "@/components/UserAvatar";
import type { WorkspaceBucket } from "../WorkspaceTableRow";
import WorkspaceModal, {
    FEEDBACK_STEP,
    type WorkspaceModalStep,
} from "../WorkspaceModal";
import ReportConcernDialog from "@/components/ReportConcernDialog";
import WorkspaceDetailSheet from "./WorkspaceDetailSheet";

type WorkspaceRowProps = {
    workspace: Workspace;
    bucket: WorkspaceBucket;
    usersMap: Record<string, userInfo>;
    friends: userInfo[];
    onUpdated: (workspace: Workspace, collaborators: userInfo[]) => void;
    onDeleted: (workspaceId: string) => void;
};

// Everything the desktop table spreads across columns moves into the tap-open
// sheet, so nothing here depends on hover.
const WorkspaceRow = ({
    workspace,
    bucket,
    usersMap,
    friends,
    onUpdated,
    onDeleted,
}: WorkspaceRowProps) => {
    const { user } = useUser();
    const role = useUserRole();
    const now = useNow();
    const [detailOpen, setDetailOpen] = useState(false);
    const [modalStep, setModalStep] = useState<WorkspaceModalStep | null>(null);
    const [reporting, setReporting] = useState(false);

    const viewerIsHost = !!user && isHost(user.id, workspace);

    // Mirrors the API route guard.
    const canManage = role === "tutor" && viewerIsHost;

    const canAddFeedback = canManage && bucket === "previous";

    const participants = useMemo<userInfo[]>(() => {
        const ordered = [
            workspace.host,
            ...(workspace.collaboratorIds ?? []).filter(
                (id) => id !== workspace.host,
            ),
        ];
        return ordered
            .map((id) => usersMap[id])
            .filter((u): u is userInfo => !!u);
    }, [workspace.host, workspace.collaboratorIds, usersMap]);

    const counterparty = useMemo<userInfo | null>(
        () => pickCounterparty(workspace, usersMap, user?.id),
        [workspace, usersMap, user?.id],
    );

    const status = lifecycleStatus(workspace, viewerIsHost, now);

    return (
        <>
            <button
                type="button"
                onClick={() => setDetailOpen(true)}
                className="flex w-full items-center gap-3 border-b border-foreground-third/10 px-4 py-3 text-left last:border-b-0 active:bg-foreground-third/10"
            >
                {counterparty ? (
                    <UserAvatar user={counterparty} />
                ) : (
                    <div className="size-8 shrink-0 radius-tag bg-foreground-third/40" />
                )}

                <div className="flex min-w-0 flex-1 flex-col">
                    <span
                        className={cn(
                            "truncate text-small font-poppins-bold",
                            workspace.title
                                ? "text-foreground"
                                : "text-foreground-third",
                        )}
                    >
                        {workspace.title || "Untitled workspace"}
                    </span>
                    <span className="truncate text-caption text-foreground-third">
                        {workspace.startTime
                            ? formatSessionTime(workspace.startTime)
                            : "Unset"}
                    </span>
                </div>

                {/* The dot alone carries the status here; the sheet spells it
                    out with the same Badge the table row uses. */}
                <span
                    className={cn(
                        "w-1.5 h-1.5 shrink-0 rounded-full",
                        status.dotClass,
                    )}
                />
                <span className="sr-only" suppressHydrationWarning>
                    {status.label}
                </span>
                <ChevronRightIcon className="size-4 shrink-0 text-foreground-third" />
            </button>

            <WorkspaceDetailSheet
                open={detailOpen}
                workspace={workspace}
                status={status}
                participants={participants}
                canManage={canManage}
                canAddFeedback={canAddFeedback}
                onEdit={() => {
                    setDetailOpen(false);
                    setModalStep("details");
                }}
                onAddFeedback={() => {
                    setDetailOpen(false);
                    setModalStep(FEEDBACK_STEP);
                }}
                onReport={() => {
                    setDetailOpen(false);
                    setReporting(true);
                }}
                onClose={() => setDetailOpen(false)}
            />

            <ReportConcernDialog
                open={reporting}
                onClose={() => setReporting(false)}
                workspaceId={workspace.id}
                members={participants}
            />

            {canManage && (
                <WorkspaceModal
                    open={modalStep !== null}
                    mode={{
                        kind: "edit",
                        workspace,
                        collaborators: participants,
                        past: bucket === "previous",
                    }}
                    friends={friends}
                    initialStep={modalStep ?? "details"}
                    onClose={() => setModalStep(null)}
                    onSubmitted={onUpdated}
                    onDeleted={onDeleted}
                />
            )}
        </>
    );
};

export default WorkspaceRow;
