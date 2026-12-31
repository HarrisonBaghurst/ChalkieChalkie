"use client";

import React, { useMemo } from "react";
import { useUser } from "@clerk/nextjs";
import { userInfo, Workspace } from "@/types/userTypes";
import { cn } from "@/lib/utils";
import { formatSessionTime } from "@/lib/textUtils";
import {
    participantRole,
    pickCounterparties,
} from "@/lib/dashboardCounterparty";
import { getFullName, UNNAMED_USER } from "@/lib/userColour";
import { WorkspaceColumnKey } from "@/lib/dashboardTableColumns";
import { TableColumn } from "@/lib/tableColumns";
import { useEntitlements } from "@/hooks/useEntitlements";
import {
    useWorkspaceDetails,
    type WorkspaceBucket,
} from "@/hooks/useWorkspaceDetails";
import { requestWorkspaceDelete } from "@/lib/requestWorkspaceDelete";
import TapTooltip from "@/components/TapTooltip";
import UserAvatar from "@/components/UserAvatar";
import { Badge } from "@/components/ui/badge";
import { DataTableRow } from "./DataTable";
import RowActionsMenu from "./RowActionsMenu";
import { FEEDBACK_STEP } from "./WorkspaceModal";

export type { WorkspaceBucket };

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
    const { entitlements } = useEntitlements();
    const {
        status,
        joinDenial,
        join,
        canManage,
        feedbackDue,
        openSheet,
        openStep,
        openReport,
        overlays,
    } = useWorkspaceDetails({
        workspace,
        bucket,
        usersMap,
        friends,
        onUpdated,
        onDeleted,
    });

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

    const [counterparty, ...others] = people;
    const counterpartyName = counterparty
        ? getFullName(counterparty) || UNNAMED_USER
        : null;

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
                        onSelect: openSheet,
                    },
                    ...(feedbackDue
                        ? [
                              {
                                  label: "Add feedback",
                                  onSelect: () => openStep(FEEDBACK_STEP),
                                  alert: true,
                              },
                          ]
                        : []),
                    ...(canManage
                        ? [
                              {
                                  label: "Edit workspace",
                                  onSelect: () => openStep("details"),
                              },
                          ]
                        : []),
                    {
                        label: "Report a concern",
                        onSelect: openReport,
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
                onOpen={openSheet}
                label={`${workspace.title || "Untitled workspace"}${counterpartyName ? ` with ${counterpartyName}` : ""}`}
            />
            {overlays}
        </>
    );
};

export default WorkspaceTableRow;
