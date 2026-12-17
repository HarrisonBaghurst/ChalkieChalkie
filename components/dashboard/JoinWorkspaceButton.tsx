"use client";

import Image from "next/image";
import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import TapTooltip from "@/components/TapTooltip";
import { TOOLBAR_CONTROL_HEIGHT } from "./toolbarControl";

type JoinWorkspaceButtonProps = {
    denial: string | null;
    onJoin: () => void;
    className?: string;
};

const JoinWorkspaceButton = ({
    denial,
    onJoin,
    className,
}: JoinWorkspaceButtonProps) => {
    const button = (
        <Button
            variant="cta"
            disabled={!!denial}
            onClick={onJoin}
            className={cn(
                "w-full gap-2 py-2 px-5 text-small whitespace-nowrap",
                TOOLBAR_CONTROL_HEIGHT,
            )}
        >
            <Image src="/icons/external-link.svg" alt="" width={18} height={18} />
            Join workspace
        </Button>
    );

    if (!denial) {
        return <span className={cn("flex", className)}>{button}</span>;
    }

    return (
        <TapTooltip content={denial}>
            <span className={cn("flex rounded-full", className)}>
                {button}
            </span>
        </TapTooltip>
    );
};

export default JoinWorkspaceButton;
