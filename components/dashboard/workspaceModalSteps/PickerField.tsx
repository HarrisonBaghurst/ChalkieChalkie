import React, { useEffect, useRef, useState } from "react";
import { ChevronDownIcon } from "lucide-react";
import { cn } from "@/lib/utils";
import { fieldClasses } from "@/components/ui/input";
import {
    Popover,
    PopoverContent,
    PopoverTrigger,
} from "@/components/ui/popover";

type PickerFieldProps = {
    label: string;
    value: string | null;
    placeholder: string;
    open: boolean;
    onOpenChange: (open: boolean) => void;
    contentClassName?: string;
    children: React.ReactNode;
};

const PickerField = ({
    label,
    value,
    placeholder,
    open,
    onOpenChange,
    contentClassName,
    children,
}: PickerFieldProps) => {
    const triggerRef = useRef<HTMLButtonElement>(null);
    const contentRef = useRef<HTMLDivElement>(null);
    const [container, setContainer] = useState<HTMLElement | null>(null);

    const handleOpenChange = (next: boolean) => {
        if (next) {
            setContainer(
                triggerRef.current?.closest<HTMLElement>(
                    '[data-slot="dialog-content"]',
                ) ?? null,
            );
        }
        onOpenChange(next);
    };

    useEffect(() => {
        if (!open) return;
        const onPointerDown = (e: PointerEvent) => {
            const target = e.target as Node;
            if (triggerRef.current?.contains(target)) return;
            if (contentRef.current?.contains(target)) return;
            onOpenChange(false);
        };
        document.addEventListener("pointerdown", onPointerDown, true);
        return () =>
            document.removeEventListener("pointerdown", onPointerDown, true);
    }, [open, onOpenChange]);

    return (
        <Popover open={open} onOpenChange={handleOpenChange}>
            <PopoverTrigger asChild>
                <button
                    ref={triggerRef}
                    type="button"
                    className={cn(
                        fieldClasses(true, "control"),
                        "relative pr-9 text-left",
                    )}
                >
                    <span className="pointer-events-none absolute top-1.5 left-3 origin-left scale-[0.85] text-small text-foreground-second">
                        {label}
                    </span>
                    <span
                        className={cn(
                            "block truncate",
                            value ? "text-foreground" : "text-foreground-third",
                        )}
                    >
                        {value ?? placeholder}
                    </span>
                    <ChevronDownIcon
                        className={cn(
                            "absolute top-1/2 right-3 size-4 -translate-y-1/2 text-foreground-third transition-transform",
                            open && "rotate-180",
                        )}
                    />
                </button>
            </PopoverTrigger>
            <PopoverContent
                ref={contentRef}
                container={container}
                align="start"
                onCloseAutoFocus={(e) => e.preventDefault()}
                className={cn("w-auto gap-1", contentClassName)}
            >
                {children}
            </PopoverContent>
        </Popover>
    );
};

export const PickerHeading = ({ children }: { children: React.ReactNode }) => (
    <p className="px-2 pt-1 pb-0.5 text-caption text-foreground-third">
        {children}
    </p>
);

export const PickerOption = ({
    selected,
    className,
    children,
    ...props
}: React.ComponentProps<"button"> & { selected: boolean }) => (
    <button
        type="button"
        aria-pressed={selected}
        className={cn(
            "flex w-full items-center justify-between gap-6 radius-tag px-2 py-1.5 text-left text-small outline-none transition-colors focus-visible:ring-3 focus-visible:ring-ring/50 disabled:cursor-not-allowed disabled:opacity-40",
            selected
                ? "bg-foreground/10 text-foreground"
                : "text-foreground-second hover:bg-foreground-third/10 hover:text-foreground",
            className,
        )}
        {...props}
    >
        {children}
    </button>
);

export const PickerDivider = () => (
    <div className="my-1 h-px bg-foreground-third/15" />
);

export default PickerField;
