import { ReplayButton } from "@/components/home/MockBoard";
import { cn } from "@/lib/utils";

type FeatureTileProps = {
    title: string;
    body: string;
    tileRef: React.Ref<HTMLDivElement>;
    showReplay: boolean;
    onReplay: () => void;
    className?: string;
    visualClassName?: string;
    dotted?: boolean;
    children: React.ReactNode;
};

const FeatureTile = ({
    title,
    body,
    tileRef,
    showReplay,
    onReplay,
    className,
    visualClassName,
    dotted = true,
    children,
}: FeatureTileProps) => (
    <li
        className={cn(
            "flex flex-col bg-card radius-surface border border-border overflow-hidden",
            className,
        )}
    >
        <div
            ref={tileRef}
            className={cn(
                "@container relative flex-1 flex items-center justify-center px-6 pt-14 pb-6 bg-background-second border-b border-border overflow-hidden select-none",
                dotted && "dotted-paper bg-size-[32px_32px]",
                visualClassName,
            )}
        >
            {children}
            {showReplay && (
                <div className="absolute z-40 top-3 right-3">
                    <ReplayButton onReplay={onReplay} />
                </div>
            )}
        </div>
        <div className="flex flex-col gap-2 p-6">
            <h3 className="text-subheading">{title}</h3>
            <p className="text-body text-foreground-second">{body}</p>
        </div>
    </li>
);

export default FeatureTile;
