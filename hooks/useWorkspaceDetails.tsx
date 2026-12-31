"use client";

import React, { useMemo, useState } from "react";
import { useUser } from "@clerk/nextjs";
import { userInfo, Workspace } from "@/types/userTypes";
import { isHost } from "@/lib/workspaceHost";
import { joinDenialLabel, lifecycleStatus } from "@/lib/workspaceLifecycle";
import { useUserRole } from "@/hooks/useUserRole";
import { useNow } from "@/hooks/useNow";
import { useJoinWorkspace } from "@/hooks/useJoinWorkspace";
import ReportConcernDialog from "@/components/ReportConcernDialog";
import WorkspaceModal, {
    FEEDBACK_STEP,
    type WorkspaceModalStep,
} from "@/components/dashboard/WorkspaceModal";
import WorkspaceSheet from "@/components/dashboard/WorkspaceSheet";

export type WorkspaceBucket = "upcoming" | "previous";

type UseWorkspaceDetailsArgs = {
    workspace: Workspace;
    bucket: WorkspaceBucket;
    usersMap: Record<string, userInfo>;
    friends: userInfo[];
    onUpdated: (workspace: Workspace, collaborators: userInfo[]) => void;
    onDeleted: (workspaceId: string) => void;
};

export const useWorkspaceDetails = ({
    workspace,
    bucket,
    usersMap,
    friends,
    onUpdated,
    onDeleted,
}: UseWorkspaceDetailsArgs) => {
    const { user } = useUser();
    const role = useUserRole();
    const now = useNow();
    const [sheetOpen, setSheetOpen] = useState(false);
    const [modalStep, setModalStep] = useState<WorkspaceModalStep | null>(null);
    const [reporting, setReporting] = useState(false);

    const viewerIsHost = !!user && isHost(user.id, workspace);

    const status = lifecycleStatus(workspace, viewerIsHost, now);
    const joinDenial = joinDenialLabel(workspace, viewerIsHost, now);

    const { join, dialog } = useJoinWorkspace(workspace, viewerIsHost, now);

    const canManage = role === "tutor" && viewerIsHost;

    const canAddFeedback = canManage && bucket === "previous";
    const feedbackDue = canAddFeedback && !workspace.feedback;

    const collaborators = useMemo<userInfo[]>(() => {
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

    const openSheet = () => setSheetOpen(true);

    const openStep = (step: WorkspaceModalStep) => {
        setSheetOpen(false);
        setModalStep(step);
    };

    const openReport = () => {
        setSheetOpen(false);
        setReporting(true);
    };

    const overlays = (
        <>
            <WorkspaceSheet
                open={sheetOpen}
                workspace={workspace}
                status={status}
                participants={collaborators}
                canManage={canManage}
                isPast={bucket === "previous"}
                canAddFeedback={canAddFeedback}
                joinDenial={joinDenial}
                onJoin={() => {
                    setSheetOpen(false);
                    join();
                }}
                onEdit={() => openStep("details")}
                onAddFeedback={() => openStep(FEEDBACK_STEP)}
                onReport={openReport}
                onClose={() => setSheetOpen(false)}
            />
            {canManage && (
                <WorkspaceModal
                    open={modalStep !== null}
                    mode={{
                        kind: "edit",
                        workspace,
                        collaborators,
                        past: bucket === "previous",
                    }}
                    friends={friends}
                    initialStep={modalStep ?? "details"}
                    onClose={() => setModalStep(null)}
                    onSubmitted={onUpdated}
                    onDeleted={onDeleted}
                />
            )}
            {dialog}
            <ReportConcernDialog
                open={reporting}
                onClose={() => setReporting(false)}
                workspaceId={workspace.id}
                members={collaborators}
            />
        </>
    );

    return {
        status,
        joinDenial,
        join,
        canManage,
        feedbackDue,
        openSheet,
        openStep,
        openReport,
        overlays,
    };
};
