"use client";

import * as React from "react";
import { cva, type VariantProps } from "class-variance-authority";
import { Tabs as TabsPrimitive } from "radix-ui";
import { motion, useReducedMotion } from "motion/react";

import { cn } from "@/lib/utils";

/*  Restyled to the segmented bar this replaces: a `.control-surface` track with
    p-1, and an active pill of `bg-foreground-third/30`. Heights are intrinsic
    (padding-driven) rather than fixed, as they were before, so the bar grows
    with the type scale. Radix supplies the arrow-key roving focus the old
    button row never had. */

type TabsContextValue = {
    activeValue: string | undefined;
    indicatorId: string;
};

const TabsContext = React.createContext<TabsContextValue | null>(null);

function Tabs({
    className,
    orientation = "horizontal",
    value,
    defaultValue,
    onValueChange,
    ...props
}: React.ComponentProps<typeof TabsPrimitive.Root>) {
    const [uncontrolledValue, setUncontrolledValue] =
        React.useState(defaultValue);
    const indicatorId = React.useId();
    const activeValue = value ?? uncontrolledValue;

    const handleValueChange = (next: string) => {
        setUncontrolledValue(next);
        onValueChange?.(next);
    };

    return (
        <TabsContext.Provider value={{ activeValue, indicatorId }}>
            <TabsPrimitive.Root
                data-slot="tabs"
                data-orientation={orientation}
                value={value}
                defaultValue={defaultValue}
                onValueChange={handleValueChange}
                className={cn(
                    "group/tabs flex gap-2 data-horizontal:flex-col",
                    className,
                )}
                {...props}
            />
        </TabsContext.Provider>
    );
}

const tabsListVariants = cva(
    "group/tabs-list inline-flex w-fit items-center justify-center gap-1 p-1 group-data-vertical/tabs:h-fit group-data-vertical/tabs:flex-col",
    {
        variants: {
            variant: {
                default: "control-surface",
                line: "rounded-none bg-transparent",
            },
        },
        defaultVariants: {
            variant: "default",
        },
    },
);

function TabsList({
    className,
    variant = "default",
    ...props
}: React.ComponentProps<typeof TabsPrimitive.List> &
    VariantProps<typeof tabsListVariants>) {
    return (
        <TabsPrimitive.List
            data-slot="tabs-list"
            data-variant={variant}
            className={cn(tabsListVariants({ variant }), className)}
            {...props}
        />
    );
}

function TabsTrigger({
    className,
    value,
    children,
    ...props
}: React.ComponentProps<typeof TabsPrimitive.Trigger>) {
    const context = React.useContext(TabsContext);
    const reduceMotion = useReducedMotion();
    const active = context?.activeValue === value;

    return (
        <TabsPrimitive.Trigger
            data-slot="tabs-trigger"
            className={cn(
                "relative isolate inline-flex flex-1 cursor-pointer items-center justify-center gap-2 radius-tag border border-transparent px-3 py-1.5 text-small whitespace-nowrap text-foreground-third transition-colors group-data-vertical/tabs:w-full group-data-vertical/tabs:justify-start hover:text-foreground-second focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/50 disabled:cursor-not-allowed disabled:opacity-40 data-active:text-foreground [&_svg]:pointer-events-none [&_svg]:shrink-0 [&_svg:not([class*='size-'])]:size-4",
                "after:absolute after:bg-foreground after:opacity-0 after:transition-opacity group-data-horizontal/tabs:after:inset-x-0 group-data-horizontal/tabs:after:bottom-[-5px] group-data-horizontal/tabs:after:h-0.5 group-data-vertical/tabs:after:inset-y-0 group-data-vertical/tabs:after:-right-1 group-data-vertical/tabs:after:w-0.5 group-data-[variant=line]/tabs-list:data-active:after:opacity-100",
                className,
            )}
            value={value}
            {...props}
        >
            {active && context && (
                <motion.span
                    layoutId={context.indicatorId}
                    aria-hidden
                    transition={
                        reduceMotion
                            ? { duration: 0 }
                            : { type: "tween", duration: 0.2, ease: "easeOut" }
                    }
                    className="absolute -inset-px -z-10 radius-tag bg-foreground-third/30 group-data-[variant=line]/tabs-list:hidden"
                />
            )}
            {children}
        </TabsPrimitive.Trigger>
    );
}

function TabsContent({
    className,
    ...props
}: React.ComponentProps<typeof TabsPrimitive.Content>) {
    return (
        <TabsPrimitive.Content
            data-slot="tabs-content"
            className={cn("flex-1 outline-none", className)}
            {...props}
        />
    );
}

export { Tabs, TabsList, TabsTrigger, TabsContent, tabsListVariants };
