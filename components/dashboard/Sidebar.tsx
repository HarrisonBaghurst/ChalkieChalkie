"use client";

import React from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useUser } from "@clerk/nextjs";
import {
    CalendarDays,
    ChevronDown,
    GraduationCap,
    Library,
    LucideIcon,
    Settings,
} from "lucide-react";
import { cn } from "@/lib/utils";
import { useUserRole } from "@/hooks/useUserRole";
import {
    byCollapseState,
    CollapseState,
    useSidebarCollapse,
} from "./sidebarCollapse";
import { UserRole } from "@/types/userTypes";
import { Badge } from "@/components/ui/badge";
import {
    Tooltip,
    TooltipContent,
    TooltipTrigger,
} from "@/components/ui/tooltip";

type SidebarItem = {
    text: string;
    icon: LucideIcon;
    status: boolean;
    badge?: string;
    link?: string | null;
    active?: boolean;
};

const navItemClass =
    "flex gap-3 items-center radius-tag px-2 py-2 text-foreground-second transition-colors";

const navItemEnabledClass =
    "cursor-pointer hover:bg-foreground/3 hover:text-foreground";

const navItemActiveClass =
    "bg-selected text-foreground font-poppins-bold cursor-pointer";

const railRowClass = (collapsed: CollapseState) =>
    byCollapseState(
        collapsed,
        "w-9 px-0 justify-center",
        "-mx-2",
        "w-9 px-0 justify-center lg:w-auto lg:px-2 lg:justify-start lg:-mx-2",
    );

const panelOnlyClass = (collapsed: CollapseState) =>
    byCollapseState(collapsed, "hidden", "block", "hidden lg:block");

const railTooltipClass = (collapsed: CollapseState) =>
    byCollapseState(collapsed, "", "hidden", "lg:hidden");

const RailTooltip = ({
    label,
    collapsed,
    children,
}: {
    label: string;
    collapsed: CollapseState;
    children: React.ReactElement;
}) => (
    <Tooltip>
        <TooltipTrigger asChild>{children}</TooltipTrigger>
        <TooltipContent side="right" className={railTooltipClass(collapsed)}>
            {label}
        </TooltipContent>
    </Tooltip>
);

const gutterPadClass = (collapsed: CollapseState) =>
    byCollapseState(collapsed, "px-4", "px-6", "px-4 lg:px-6");

const gutterMarginClass = (collapsed: CollapseState) =>
    byCollapseState(collapsed, "mx-4", "mx-6", "mx-4 lg:mx-6");

const Divider = ({ collapsed }: { collapsed: CollapseState }) => (
    <div
        className={cn(
            "border-t border-foreground/15",
            gutterMarginClass(collapsed),
        )}
    />
);

const Section = ({
    title,
    collapsed,
    children,
}: {
    title: string;
    collapsed: CollapseState;
    children: React.ReactNode;
}) => (
    <div
        className={cn("flex flex-col gap-4 py-4", gutterPadClass(collapsed))}
    >
        <p
            className={cn(
                "text-caption text-foreground-third text-nowrap",
                panelOnlyClass(collapsed),
            )}
        >
            {title}
        </p>
        <div className="flex flex-col gap-1">{children}</div>
    </div>
);

type SidebarProps = {
    role?: UserRole;
};

const Sidebar = ({ role: serverRole }: SidebarProps) => {
    const { isLoaded } = useUser();
    const pathname = usePathname();
    const clientRole = useUserRole();
    const { collapsed, toggle } = useSidebarCollapse();

    const role = serverRole ?? clientRole;
    const roleKnown = !!serverRole || isLoaded;

    const connectionsLabel = role === "student" ? "Tutors" : "Students";

    const navigation: SidebarItem[] = [
        {
            text: "Dashboard",
            icon: Library,
            status: true,
            link: "/dashboard",
            active: pathname === "/dashboard",
        },
        {
            text: connectionsLabel,
            icon: GraduationCap,
            status: roleKnown && role !== "admin",
            link: "/dashboard/connections",
            active: pathname === "/dashboard/connections",
        },
        ...(role === "admin"
            ? []
            : [
                  {
                      text: "Calendar",
                      icon: CalendarDays,
                      status: roleKnown,
                      link: "/dashboard/calendar",
                      active: pathname === "/dashboard/calendar",
                  },
              ]),
    ];

    const account: SidebarItem[] = [
        {
            text: "Settings",
            icon: Settings,
            status: true,
            link: "/dashboard/settings",
            active: pathname === "/dashboard/settings",
        },
    ];

    const renderItem = (item: SidebarItem, key: React.Key) => {
        const content = (
            <>
                <div
                    className={cn(
                        "flex gap-2.5 items-center",
                        !item.status && !item.active && "opacity-25",
                    )}
                >
                    <item.icon
                        aria-hidden
                        className="size-5 shrink-0 text-foreground-third"
                    />
                    <p
                        className={cn(
                            "text-small text-nowrap",
                            item.active
                                ? "text-foreground"
                                : "text-foreground-second",
                            panelOnlyClass(collapsed),
                        )}
                    >
                        {item.text}
                    </p>
                </div>
                {item.badge && (
                    <Badge
                        variant="outline"
                        className={cn(
                            "ml-auto",
                            byCollapseState(
                                collapsed,
                                "hidden",
                                "inline-flex",
                                "hidden lg:inline-flex",
                            ),
                        )}
                    >
                        {item.badge}
                    </Badge>
                )}
            </>
        );
        const className = cn(
            navItemClass,
            railRowClass(collapsed),
            item.active
                ? navItemActiveClass
                : item.status
                  ? navItemEnabledClass
                  : "cursor-not-allowed",
        );

        const row =
            item.link && item.status ? (
                <Link
                    href={item.link}
                    aria-current={item.active ? "page" : undefined}
                    className={className}
                >
                    {content}
                </Link>
            ) : (
                <div className={className}>{content}</div>
            );

        return (
            <RailTooltip
                key={key}
                collapsed={collapsed}
                label={item.badge ? `${item.text} · ${item.badge}` : item.text}
            >
                {row}
            </RailTooltip>
        );
    };

    return (
        <div
            className={cn(
                "fixed z-50 h-dvh transition-[width]",
                byCollapseState(collapsed, "w-17", "w-75", "w-17 lg:w-75"),
            )}
        >
            <div className="bg-background border-r border-foreground/15 h-full w-full flex flex-col overflow-hidden">
                <div
                    className={cn(
                        "flex items-center h-17 shrink-0",
                        gutterPadClass(collapsed),
                    )}
                >
                    <Link
                        href="/"
                        className={cn(
                            "text-subheading font-semibold text-foreground text-nowrap",
                            panelOnlyClass(collapsed),
                        )}
                    >
                        Chalkie Chalkie
                    </Link>
                </div>
                <Divider collapsed={collapsed} />
                <Section title="Navigation" collapsed={collapsed}>
                    {navigation.map((item, i) => renderItem(item, i))}
                </Section>
                <div className="mt-auto">
                    <Divider collapsed={collapsed} />
                    <Section title="Account" collapsed={collapsed}>
                        {account.map((item, i) => renderItem(item, i))}
                    </Section>
                </div>
                <Divider collapsed={collapsed} />
                <div
                    className={cn(
                        "flex py-4",
                        gutterPadClass(collapsed),
                        byCollapseState(
                            collapsed,
                            "justify-center",
                            "justify-between",
                            "justify-center lg:justify-between",
                        ),
                    )}
                >
                    <p
                        className={cn(
                            "text-foreground-third text-caption text-nowrap",
                            panelOnlyClass(collapsed),
                        )}
                    >
                        © Chalkie Chalkie 2026
                    </p>
                    <Link
                        href="/changelog"
                        className="text-foreground-third text-caption transition-colors hover:text-foreground hover:underline"
                    >
                        v{process.env.NEXT_PUBLIC_VERSION}
                    </Link>
                </div>
            </div>
            <button
                type="button"
                onClick={toggle}
                aria-label="Toggle sidebar"
                className="absolute top-1/2 right-0 translate-x-1/2 -translate-y-1/2 flex items-center justify-center w-4 h-12 rounded-full border border-foreground/15 bg-background cursor-pointer transition-colors hover:bg-card-background-hover"
            >
                <ChevronDown
                    aria-hidden
                    className={cn(
                        "size-3 shrink-0 text-foreground-third transition-transform",
                        byCollapseState(
                            collapsed,
                            "-rotate-90",
                            "rotate-90",
                            "-rotate-90 lg:rotate-90",
                        ),
                    )}
                />
            </button>
        </div>
    );
};

export default Sidebar;
