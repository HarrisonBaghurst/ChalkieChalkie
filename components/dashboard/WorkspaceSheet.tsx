"use client";

import React from "react";
import { userInfo, Workspace } from "@/types/userTypes";
import { cn } from "@/lib/utils";
import { formatSessionTime } from "@/lib/textUtils";
import { participantRole } from "@/lib/dashboardCounterparty";
import { getFullName, UNNAMED_USER } from "@/lib/userColour";
import type { LifecycleStatus } from "@/lib/workspaceLifecycle";
import {
    Sheet,
    SheetBody,
    SheetContent,
    SheetDescription,
    SheetFooter,
    SheetHeader,
    SheetTitle,
} from "@/components/ui/sheet";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import UserAvatar from "@/components/UserAvatar";
import { TOOLBAR_CONTROL_HEIGHT } from "./toolbarControl";
import JoinWorkspaceButton from "./JoinWorkspaceButton";

type WorkspaceSheetProps = {
    open: boolean;
    workspace: Workspace;
    status: LifecycleStatus;
    participants: userInfo[];
    canManage: boolean;
    isPast: boolean;
    canAddFeedback: boolean;
    joinDenial: string | null;
    onJoin: () => void;
    onEdit: () => void;
    onAddFeedback: () => void;
    onReport: () => void;
    onClose: () => void;
};

const SECTION_CLASS = "flex flex-col gap-3 py-6 first:pt-0 last:pb-0";

const FOOTER_BUTTON_CLASS = cn(
    "w-full px-5 text-small",
    TOOLBAR_CONTROL_HEIGHT,
);

const Section = ({
    label,
    children,
}: {
    label: string;
    children: React.ReactNode;
}) => (
    <section className={SECTION_CLASS}>
        <h3 className="text-caption text-foreground-third">{label}</h3>
        {children}
    </section>
);

const Prose = ({ text, empty }: { text: string; empty: string }) =>
    text ? (
        <p className="whitespace-pre-wrap wrap-break-word text-small text-foreground-second leading-6">
            {text}
        </p>
    ) : (
        <p className="text-small text-foreground-third">{empty}</p>
    );

const WorkspaceSheet = ({
    open,
    workspace,
    status,
    participants,
    canManage,
    isPast,
    canAddFeedback,
    joinDenial,
    onJoin,
    onEdit,
    onAddFeedback,
    onReport,
    onClose,
}: WorkspaceSheetProps) => {
    return (
        <Sheet open={open} onOpenChange={(next) => !next && onClose()}>
            <SheetContent
                side="right"
                className="w-full max-w-120"
                onClick={(e) => e.stopPropagation()}
            >
                <SheetHeader>
                    <SheetTitle
                        className={cn(
                            "wrap-break-word font-poppins-regular",
                            !workspace.title && "text-foreground-third",
                        )}
                    >
                        {workspace.title || "Untitled workspace"}
                    </SheetTitle>
                    <SheetDescription suppressHydrationWarning>
                        {workspace.startTime
                            ? formatSessionTime(workspace.startTime)
                            : "No start time set"}
                    </SheetDescription>
                </SheetHeader>

                <SheetBody>
                    <div className="flex flex-col divide-y divide-foreground/15">
                        <div className={SECTION_CLASS}>
                            <Badge
                                variant="status"
                                className="p-0"
                                suppressHydrationWarning
                            >
                                <span
                                    className={cn(
                                        "w-1.5 h-1.5 rounded-full",
                                        status.dotClass,
                                    )}
                                />
                                {status.label}
                            </Badge>
                        </div>

                        <Section label="People">
                            <ul className="flex flex-col gap-3 py-2">
                                {participants.map((person) => (
                                    <li
                                        key={person.id}
                                        className="flex items-center gap-3"
                                    >
                                        <UserAvatar user={person} />
                                        <div className="flex min-w-0 flex-col">
                                            <span className="truncate text-small text-foreground">
                                                {getFullName(person) ||
                                                    UNNAMED_USER}
                                            </span>
                                            <span className="text-caption text-foreground-third">
                                                {participantRole(
                                                    workspace,
                                                    person.id,
                                                )}
                                            </span>
                                        </div>
                                    </li>
                                ))}
                            </ul>
                        </Section>

                        <Section label="Description">
                            <Prose
                                text={workspace.description}
                                empty="No description"
                            />
                        </Section>

                        {isPast && (
                            <Section label="Feedback">
                                {!workspace.feedback && canAddFeedback ? (
                                    <Button
                                        variant="link"
                                        size="xs"
                                        className="self-start px-0 text-small text-foreground-second hover:text-foreground"
                                        onClick={onAddFeedback}
                                    >
                                        <span
                                            aria-hidden
                                            className="size-1.5 rounded-full bg-amber-400"
                                        />
                                        Add feedback
                                    </Button>
                                ) : (
                                    <Prose
                                        text={workspace.feedback ?? ""}
                                        empty="No feedback yet"
                                    />
                                )}
                            </Section>
                        )}
                    </div>
                </SheetBody>

                <SheetFooter className="gap-5 pt-4">
                    <div
                        className={cn(
                            "grid gap-3",
                            canManage ? "grid-cols-2" : "grid-cols-1",
                        )}
                    >
                        <JoinWorkspaceButton
                            denial={joinDenial}
                            onJoin={onJoin}
                            className="min-w-0"
                        />
                        {canManage && (
                            <Button
                                variant="outline"
                                className={FOOTER_BUTTON_CLASS}
                                onClick={onEdit}
                            >
                                Edit workspace
                            </Button>
                        )}
                    </div>
                    <Button
                        variant="link"
                        size="xs"
                        className="self-start px-0 text-caption text-foreground-third hover:text-foreground-second"
                        onClick={onReport}
                    >
                        Report a concern
                    </Button>
                </SheetFooter>
            </SheetContent>
        </Sheet>
    );
};

export default WorkspaceSheet;
