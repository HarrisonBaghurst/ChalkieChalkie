"use client";

import React, { useState } from "react";
import { useUser } from "@clerk/nextjs";
import { toast } from "sonner";
import { userInfo, Workspace } from "@/types/userTypes";
import { mapRoomRow, type RoomRow } from "@/lib/workspaceMapping";
import { responseDenialCopy } from "@/lib/planDenialCopy";
import { isStartTimeLocked } from "@/lib/workspaceLifecycle";
import { requestWorkspaceDelete } from "@/lib/requestWorkspaceDelete";
import { useEntitlements } from "@/hooks/useEntitlements";
import DetailsStep from "./workspaceModalSteps/DetailsStep";
import WhenStep from "./workspaceModalSteps/WhenStep";
import WhoStep from "./workspaceModalSteps/WhoStep";
import FeedbackStep from "./workspaceModalSteps/FeedbackStep";
import HoldButton from "./HoldButton";
import { Button } from "@/components/ui/button";
import {
    Dialog,
    DialogClose,
    DialogContent,
    DialogTitle,
} from "@/components/ui/dialog";
import Stepper from "@/components/ui/Stepper";
import { XIcon } from "lucide-react";

export type WorkspaceModalMode =
    | { kind: "create"; day?: Date }
    | {
          kind: "edit";
          workspace: Workspace;
          collaborators: userInfo[];
          past: boolean;
      };

export type WorkspaceModalStep = "details" | "when" | "who" | "feedback";

export const FEEDBACK_STEP: WorkspaceModalStep = "feedback";

type WorkspaceModalProps = {
    open: boolean;
    mode: WorkspaceModalMode;
    friends: userInfo[];
    initialStep?: WorkspaceModalStep;
    onClose: () => void;
    onSubmitted: (workspace: Workspace, collaborators: userInfo[]) => void;
    onDeleted: (workspaceId: string) => void;
};

type FormData = {
    title: string;
    description: string;
    startTime: Date | null;
    collaborators: userInfo[];
    feedback: string;
};

const STEP_LABELS: Record<WorkspaceModalStep, string> = {
    details: "Details",
    when: "When",
    who: "Who",
    feedback: "Feedback",
};

const stepsFor = (mode: WorkspaceModalMode): WorkspaceModalStep[] => {
    if (mode.kind === "create") return ["details", "when", "who"];
    return [
        "details",
        ...(isStartTimeLocked(mode.workspace) ? [] : ["when" as const]),
        "who",
        ...(mode.past ? ["feedback" as const] : []),
    ];
};

const emptyForm: FormData = {
    title: "",
    description: "",
    startTime: null,
    collaborators: [],
    feedback: "",
};

type ClerkUser = ReturnType<typeof useUser>["user"];

const initialForm = (mode: WorkspaceModalMode, user: ClerkUser): FormData => {
    if (mode.kind === "edit") {
        return {
            title: mode.workspace.title ?? "",
            description: mode.workspace.description ?? "",
            startTime: mode.workspace.startTime
                ? new Date(mode.workspace.startTime)
                : null,
            collaborators: mode.collaborators,
            feedback: mode.workspace.feedback ?? "",
        };
    }

    const ownerInfo: userInfo | null = user
        ? {
              id: user.id,
              firstName: user.firstName ?? "",
              lastName: user.lastName ?? "",
              email:
                  user.primaryEmailAddress?.emailAddress ??
                  user.emailAddresses[0]?.emailAddress ??
                  "",
          }
        : null;

    return { ...emptyForm, collaborators: ownerInfo ? [ownerInfo] : [] };
};

const WorkspaceModal = (props: WorkspaceModalProps) => {
    if (!props.open) return null;
    return <WorkspaceModalContent {...props} />;
};

const WorkspaceModalContent = ({
    mode,
    friends,
    initialStep = "details",
    onClose,
    onSubmitted,
    onDeleted,
}: WorkspaceModalProps) => {
    const { user } = useUser();
    const { entitlements } = useEntitlements();
    const [steps] = useState(() => stepsFor(mode));
    const [index, setIndex] = useState(() =>
        Math.max(0, steps.indexOf(initialStep)),
    );
    const [form, setForm] = useState<FormData>(() => initialForm(mode, user));
    const [submitting, setSubmitting] = useState(false);

    const handleSubmit = async () => {
        if (!user || submitting) return;
        setSubmitting(true);

        const isCreate = mode.kind === "create";

        const body = {
            title: form.title,
            description: form.description,
            startTime: form.startTime ? form.startTime.toISOString() : null,
            collaborators: form.collaborators.map((c) => c.id),
            feedback: form.feedback,
        };

        const url = isCreate
            ? `${process.env.NEXT_PUBLIC_APP_URL}/api/workspaces`
            : `${process.env.NEXT_PUBLIC_APP_URL}/api/workspaces/${mode.workspace.id}`;

        try {
            const res = await fetch(url, {
                method: isCreate ? "POST" : "PATCH",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify(body),
            });

            if (!res.ok) {
                const denial = await responseDenialCopy(res);
                if (denial) {
                    toast.error(denial.title, {
                        description: denial.description,
                    });
                    return;
                }
                toast.error(
                    isCreate
                        ? "Failed to create workspace."
                        : "Failed to update workspace.",
                    { description: "Please try again." },
                );
                return;
            }

            const raw: RoomRow = await res.json();
            const mapped = mapRoomRow(raw);
            toast.success(
                isCreate ? "Workspace created." : "Workspace updated.",
            );
            onSubmitted(mapped, form.collaborators);
            onClose();
        } catch (err) {
            console.error(err);
            toast.error("Something went wrong.");
        } finally {
            setSubmitting(false);
        }
    };

    const handleDelete = async () => {
        if (mode.kind !== "edit") return;
        const deleted = await requestWorkspaceDelete(mode.workspace.id);
        if (!deleted) return;
        onDeleted(mode.workspace.id);
        onClose();
    };

    const step = steps[index];
    const isFirstStep = index === 0;
    const isFinalStep = index === steps.length - 1;
    const isEdit = mode.kind === "edit";

    const saveLabel = submitting ? "Saving..." : isEdit ? "Save" : "Create";

    return (
        <Dialog open onOpenChange={(next) => !next && onClose()}>
            <DialogContent
                showCloseButton={false}
                mobileFullScreen
                className="lg:h-[min(40rem,85dvh)]"
                onClick={(e) => e.stopPropagation()}
            >
                <div className="flex items-center justify-between gap-2">
                    <DialogTitle className="text-title font-semibold text-foreground">
                        {isEdit ? "Edit workspace" : "Create workspace"}
                    </DialogTitle>
                    <div className="flex items-center gap-2 md:gap-4">
                        {isEdit && (
                            <HoldButton
                                label="Hold to delete"
                                busyLabel="Deleting…"
                                onComplete={handleDelete}
                            />
                        )}
                        <DialogClose asChild>
                            <Button
                                variant="ghost"
                                size="icon-sm"
                                aria-label="Close"
                                className="text-foreground-third hover:text-foreground"
                            >
                                <XIcon />
                            </Button>
                        </DialogClose>
                    </div>
                </div>

                <Stepper
                    steps={steps.map((key, i) => ({
                        id: i + 1,
                        label: STEP_LABELS[key],
                    }))}
                    current={index + 1}
                />

                <div className="flex min-h-0 flex-1 flex-col overflow-y-auto -m-1 p-1">
                    {step === "details" && (
                        <DetailsStep
                            title={form.title}
                            description={form.description}
                            onTitleChange={(title) =>
                                setForm((p) => ({ ...p, title }))
                            }
                            onDescriptionChange={(description) =>
                                setForm((p) => ({ ...p, description }))
                            }
                        />
                    )}
                    {step === "when" && (
                        <WhenStep
                            value={form.startTime}
                            initialDay={
                                mode.kind === "create" ? mode.day : undefined
                            }
                            limits={entitlements}
                            onChange={(startTime) =>
                                setForm((p) => ({ ...p, startTime }))
                            }
                        />
                    )}
                    {step === "who" && (
                        <WhoStep
                            collaborators={form.collaborators}
                            friends={friends}
                            maxMembers={
                                entitlements?.maxWorkspaceMembers ?? null
                            }
                            onChange={(collaborators) =>
                                setForm((p) => ({ ...p, collaborators }))
                            }
                        />
                    )}
                    {step === "feedback" && (
                        <FeedbackStep
                            feedback={form.feedback}
                            onChange={(feedback) =>
                                setForm((p) => ({ ...p, feedback }))
                            }
                        />
                    )}
                </div>

                <div className="flex items-center justify-between gap-2 pb-safe">
                    {isFirstStep ? (
                        <span />
                    ) : (
                        <Button
                            variant="outline"
                            onClick={() => setIndex((i) => Math.max(0, i - 1))}
                        >
                            Back
                        </Button>
                    )}
                    <div className="flex items-center gap-2">
                        {!isFinalStep && (
                            <Button
                                variant={isEdit ? "outline" : "cta"}
                                onClick={() =>
                                    setIndex((i) =>
                                        Math.min(steps.length - 1, i + 1),
                                    )
                                }
                            >
                                Next
                            </Button>
                        )}
                        {(isFinalStep || isEdit) && (
                            <Button
                                variant="cta"
                                onClick={handleSubmit}
                                disabled={submitting}
                            >
                                {saveLabel}
                            </Button>
                        )}
                    </div>
                </div>
            </DialogContent>
        </Dialog>
    );
};

export default WorkspaceModal;
