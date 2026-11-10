"use client";

import { useState } from "react";
import Image from "next/image";
import { usePathname } from "next/navigation";
import { cn } from "@/lib/utils";
import { useUserRole } from "@/hooks/useUserRole";
import { useActionHighlight } from "@/hooks/useActionHighlight";
import {
    ACTION_HIGHLIGHT_CLASS,
    resolveDashboardAction,
} from "@/lib/dashboardActions";
import { userInfo, UserRole, Workspace } from "@/types/userTypes";
import { LinkSummary } from "@/types/linkTypes";
import { Button } from "@/components/ui/button";
import WorkspaceModal from "./WorkspaceModal";
import LinkCodeDialog from "./connections/LinkCodeDialog";
import { TOOLBAR_CONTROL_HEIGHT } from "./toolbarControl";

type PageActionProps = {
    friends?: userInfo[];
    onCreated?: (workspace: Workspace, collaborators: userInfo[]) => void;
    onLinked?: (link: LinkSummary) => void;
    role?: UserRole;
    className?: string;
};

const PageAction = ({
    friends = [],
    onCreated,
    onLinked,
    role: serverRole,
    className,
}: PageActionProps) => {
    const pathname = usePathname();
    const clientRole = useUserRole();
    const [createOpen, setCreateOpen] = useState(false);
    const [linkOpen, setLinkOpen] = useState(false);

    const role = serverRole ?? clientRole;
    const action = resolveDashboardAction(pathname, role);
    const actionReady =
        action?.id === "create-workspace" ? !!onCreated : !!onLinked;
    const highlighted = useActionHighlight(action?.id);

    if (!action || !actionReady) return null;

    return (
        <>
            <Button
                variant="cta"
                onClick={() =>
                    action.id === "create-workspace"
                        ? setCreateOpen(true)
                        : setLinkOpen(true)
                }
                className={cn(
                    "gap-2 py-2 px-5 text-small whitespace-nowrap",
                    TOOLBAR_CONTROL_HEIGHT,
                    highlighted && ACTION_HIGHLIGHT_CLASS,
                    className,
                )}
            >
                <Image src={action.icon} alt="" width={18} height={18} />
                {action.label}
            </Button>
            {action.id === "create-workspace" && (
                <WorkspaceModal
                    open={createOpen}
                    mode={{ kind: "create" }}
                    friends={friends}
                    onClose={() => setCreateOpen(false)}
                    onSubmitted={onCreated ?? (() => {})}
                    onDeleted={() => {}}
                />
            )}
            {action.id === "add-link" && (
                <LinkCodeDialog
                    open={linkOpen}
                    role={role === "student" ? "student" : "tutor"}
                    onClose={() => setLinkOpen(false)}
                    onLinked={onLinked ?? (() => {})}
                />
            )}
        </>
    );
};

export default PageAction;
