import Image from "next/image";
import { RotateCcw } from "lucide-react";
import UserAvatar, { AvatarPerson } from "@/components/UserAvatar";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

export type MockTool = "pointer" | "pen" | "highlighter" | "eraser";

const TOOLS: { tool: MockTool; icon: string }[] = [
    { tool: "pointer", icon: "/icons/mouse-pointer-2.svg" },
    { tool: "pen", icon: "/icons/pen-tool.svg" },
    { tool: "highlighter", icon: "/icons/highlighter.svg" },
    { tool: "eraser", icon: "/icons/eraser.svg" },
];

export const MockToolbar = ({
    activeTool,
    className,
}: {
    activeTool: MockTool;
    className?: string;
}) => (
    <div
        className={cn(
            "flex flex-col gap-1 p-1.5 bg-card-background radius-surface border border-border",
            className,
        )}
    >
        {TOOLS.map(({ tool, icon }) => (
            <div
                key={tool}
                className={cn(
                    "size-9 radius-control flex items-center justify-center transition-colors duration-150",
                    tool === activeTool && "bg-card-background-hover",
                )}
            >
                <Image src={icon} alt="" width={18} height={18} />
            </div>
        ))}
    </div>
);

type MockBoardProps = {
    host: AvatarPerson;
    title: string;
    people: AvatarPerson[];
    live?: boolean;
    activeTool?: MockTool;
    className?: string;
    bodyClassName?: string;
    actions?: React.ReactNode;
    children: React.ReactNode;
};

const MockBoard = ({
    host,
    title,
    people,
    live = false,
    activeTool = "pen",
    className,
    bodyClassName,
    actions,
    children,
}: MockBoardProps) => (
    <div
        className={cn(
            "w-full flex flex-col bg-card radius-surface border border-border shadow-2xl overflow-hidden",
            className,
        )}
    >
        <div className="flex items-center justify-between gap-4 px-4 py-3 border-b border-border">
            <div className="flex items-center gap-3">
                <UserAvatar user={host} />
                <div className="flex flex-col leading-tight">
                    <span className="text-caption text-foreground-second">
                        {`${host.firstName}’s`}
                    </span>
                    <span className="text-small font-poppins-bold">
                        {title}
                    </span>
                </div>
            </div>
            <div className="flex items-center gap-3">
                {actions}
                {live && <Badge variant="success">Live</Badge>}
                <div className="flex items-center gap-1">
                    {people.map((person) => (
                        <UserAvatar key={person.id} user={person} size="sm" />
                    ))}
                </div>
            </div>
        </div>
        <div
            aria-hidden
            className={cn(
                "relative flex items-center justify-center bg-background-second dotted-paper bg-size-[32px_32px]",
                bodyClassName,
            )}
        >
            <MockToolbar
                activeTool={activeTool}
                className="hidden sm:flex absolute z-20 left-4 top-1/2 -translate-y-1/2"
            />
            {children}
        </div>
    </div>
);

export const ReplayButton = ({ onReplay }: { onReplay: () => void }) => (
    <Button
        variant="ghost"
        size="sm"
        onClick={onReplay}
        className="px-3 py-1 text-small text-foreground-second"
    >
        <RotateCcw />
        Replay
    </Button>
);

export default MockBoard;
