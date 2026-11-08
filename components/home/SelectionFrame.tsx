import { cn } from "@/lib/utils";

const CORNERS = [
    "-left-px -top-px",
    "-right-px -top-px translate-x-1/2",
    "-left-px -bottom-px translate-y-1/2",
    "-right-px -bottom-px translate-x-1/2 translate-y-1/2",
];

const SelectionFrame = ({
    children,
    className,
}: {
    children: React.ReactNode;
    className?: string;
}) => {
    return (
        <div
            className={cn(
                "relative w-fit border-2 border-foreground",
                className,
            )}
        >
            {children}
            {CORNERS.map((position) => (
                <span
                    key={position}
                    aria-hidden
                    className={cn(
                        "absolute size-3 -translate-x-1/2 -translate-y-1/2 bg-foreground",
                        position,
                    )}
                />
            ))}
        </div>
    );
};

export default SelectionFrame;
