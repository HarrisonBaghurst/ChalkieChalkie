"use client";

import React, { useMemo, useState } from "react";
import { useUser } from "@clerk/nextjs";
import { userInfo, Workspace } from "@/types/userTypes";
import { cn } from "@/lib/utils";
import { formatSessionTime } from "@/lib/textUtils";
import { isHost } from "@/lib/workspaceHost";
import {
    participantRole,
    pickCounterparties,
} from "@/lib/dashboardCounterparty";
import { getFullName, UNNAMED_USER } from "@/lib/userColour";
import { joinDenialLabel, lifecycleStatus } from "@/lib/workspaceLifecycle";
import { WorkspaceColumnKey } from "@/lib/dashboardTableColumns";
import { TableColumn } from "@/lib/tableColumns";
import { useUserRole } from "@/hooks/useUserRole";
import { useEntitlements } from "@/hooks/useEntitlements";
import { useNow } from "@/hooks/useNow";
import { useJoinWorkspace } from "@/hooks/useJoinWorkspace";
import { requestWorkspaceDelete } from "@/lib/requestWorkspaceDelete";
import TapTooltip from "@/components/TapTooltip";
import UserAvatar from "@/components/UserAvatar";
import { Badge } from "@/components/ui/badge";
import { DataTableRow } from "./DataTable";
import ReportConcernDialog from "@/components/ReportConcernDialog";
import RowActionsMenu from "./RowActionsMenu";
import WorkspaceModal, {
    FEEDBACK_STEP,
    type WorkspaceModalStep,
} from "./WorkspaceModal";
import WorkspaceSheet from "./WorkspaceSheet";

export type WorkspaceBucket = "upcoming" | "previous";

type WorkspaceTableRowProps = {
    workspace: Workspace;
    bucket: WorkspaceBucket;
    columns: readonly TableColumn<WorkspaceColumnKey>[];
    usersMap: Record<string, userInfo>;
    friends: userInfo[];
    onUpdated: (workspace: Workspace, collaborators: userInfo[]) => void;
    onDeleted: (workspaceId: string) => void;
};

const WorkspaceTableRow = ({
    workspace,
    bucket,
    columns,
    usersMap,
    friends,
    onUpdated,
    onDeleted,
}: WorkspaceTableRowProps) => {
    const { user } = useUser();
    const role = useUserRole();
    const { entitlements } = useEntitlements();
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

    const memberCap = entitlements?.maxWorkspaceMembers ?? null;
    const memberCount = (workspace.collaboratorIds ?? []).length;
    const overCap =
        canManage &&
        bucket === "upcoming" &&
        memberCap !== null &&
        memberCount > memberCap;

    const people = useMemo<userInfo[]>(
        () => pickCounterparties(workspace, usersMap, user?.id),
        [workspace, usersMap, user?.id],
    );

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

    const [counterparty, ...others] = people;
    const counterpartyName = counterparty
        ? getFullName(counterparty) || UNNAMED_USER
        : null;

    const openStep = (step: WorkspaceModalStep) => {
        setSheetOpen(false);
        setModalStep(step);
    };

    const cells: Record<WorkspaceColumnKey, React.ReactNode> = {
        person: (
            <div className="flex items-center gap-3">
                {counterparty ? (
                    <UserAvatar user={counterparty} className="shrink-0" />
                ) : (
                    <div className="size-8 shrink-0 radius-tag bg-foreground-third/40" />
                )}
                <div className="flex min-w-0 flex-col">
                    <span
                        className={cn(
                            "truncate font-poppins-bold",
                            counterpartyName
                                ? "text-foreground"
                                : "text-foreground-third",
                        )}
                    >
                        {counterpartyName ?? "No one yet"}
                    </span>
                    {counterparty && (
                        <span className="truncate text-caption text-foreground-third">
                            {participantRole(workspace, counterparty.id)}
                            {others.length > 0 && ` +${others.length} more`}
                        </span>
                    )}
                </div>
                {overCap && (
                    <span
                        className="ml-auto shrink-0"
                        onClick={(e) => e.stopPropagation()}
                    >
                        <TapTooltip
                            content={
                                <div className="w-56 whitespace-normal">
                                    This workspace has {memberCount} people but
                                    your plan allows {memberCap}. Remove{" "}
                                    {memberCount - (memberCap ?? 0)} before the
                                    lesson, or only some will get in.
                                </div>
                            }
                        >
                            <Badge variant="destructive">Over limit</Badge>
                        </TapTooltip>
                    </span>
                )}
            </div>
        ),
        startTime: workspace.startTime ? (
            <span
                className="whitespace-nowrap text-foreground"
                suppressHydrationWarning
            >
                {formatSessionTime(workspace.startTime)}
            </span>
        ) : (
            <span className="text-foreground-third">Unset</span>
        ),
        status: (
            <Badge variant="status" suppressHydrationWarning>
                <span
                    className={cn("w-1.5 h-1.5 rounded-full", status.dotClass)}
                />
                {status.label}
            </Badge>
        ),
        title: (
            <span
                className={cn(
                    "block truncate",
                    workspace.title
                        ? "text-foreground-second"
                        : "text-foreground-third",
                )}
            >
                {workspace.title || "Untitled workspace"}
            </span>
        ),
        actions: (
            <RowActionsMenu
                alert={feedbackDue ? "Feedback due" : undefined}
                hold={
                    canManage
                        ? {
                              label: "Hold to delete",
                              busyLabel: "Deleting…",
                              onComplete: async () => {
                                  if (await requestWorkspaceDelete(workspace.id)) {
                                      onDeleted(workspace.id);
                                  }
                              },
                          }
                        : undefined
                }
                actions={[
                    {
                        label: joinDenial ?? "Join workspace",
                        onSelect: join,
                        disabled: !!joinDenial,
                    },
                    {
                        label: "View details",
                        onSelect: () => setSheetOpen(true),
                    },
                    ...(feedbackDue
                        ? [
                              {
                                  label: "Add feedback",
                                  onSelect: () => setModalStep(FEEDBACK_STEP),
                                  alert: true,
                              },
                          ]
                        : []),
                    ...(canManage
                        ? [
                              {
                                  label: "Edit workspace",
                                  onSelect: () => setModalStep("details"),
                              },
                          ]
                        : []),
                    {
                        label: "Report a concern",
                        onSelect: () => setReporting(true),
                    },
                ]}
            />
        ),
    };

    return (
        <>
            <DataTableRow
                columns={columns}
                cells={cells}
                onOpen={() => setSheetOpen(true)}
                label={`${workspace.title || "Untitled workspace"}${counterpartyName ? ` with ${counterpartyName}` : ""}`}
            />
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
                onReport={() => {
                    setSheetOpen(false);
                    setReporting(true);
                }}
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
};

export default WorkspaceTableRow;
