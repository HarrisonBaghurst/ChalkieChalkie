"use client";

import { ReactNode } from "react";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { userInfo } from "@/types/userTypes";
import { DashboardFilterState } from "@/lib/dashboardFilters";
import { formatMonthName } from "@/lib/calendarMonth";
import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import Skeleton from "@/components/ui/Skeleton";
import Filters from "../Filters";
import ClearFiltersButton from "../ClearFiltersButton";
import FixedDigits from "../FixedDigits";
import SearchField from "../SearchField";
import ToolbarReveal from "../ToolbarReveal";
import { TOOLBAR_CONTROL_HEIGHT } from "../toolbarControl";

type CalendarControlsProps = {
    month: Date | null;
    showToday: boolean;
    onPrevious: () => void;
    onNext: () => void;
    onToday: () => void;
    collaborators: userInfo[];
    filters: DashboardFilterState;
    hasActiveFilters: boolean;
    onChangeSearch: (search: string) => void;
    onChangeCollaboratorIds: (ids: string[]) => void;
    onClearFilters: () => void;
    action?: ReactNode;
};

const STEP_BUTTON_CLASS = cn("aspect-square p-0", TOOLBAR_CONTROL_HEIGHT);

const MONTH_NAMES = Array.from({ length: 12 }, (_, i) =>
    formatMonthName(new Date(2000, i, 1)),
);

const YEAR_SLOTS = 4;

const STACK_CELL_CLASS = "col-start-1 row-start-1";

const MonthLabel = ({ month }: { month: Date | null }) => (
    <div className="grid items-center text-body">
        {MONTH_NAMES.map((name) => (
            <span
                key={name}
                aria-hidden
                className={cn(
                    "invisible flex gap-1.5 whitespace-nowrap",
                    STACK_CELL_CLASS,
                )}
            >
                <span className="font-poppins-bold">{name}</span>
                <FixedDigits slots={YEAR_SLOTS} />
            </span>
        ))}
        {month ? (
            <span
                aria-live="polite"
                className={cn(
                    "flex justify-center gap-1.5 whitespace-nowrap",
                    STACK_CELL_CLASS,
                )}
            >
                <span className="font-poppins-bold text-foreground">
                    {formatMonthName(month)}
                </span>
                <FixedDigits
                    value={month.getFullYear()}
                    slots={YEAR_SLOTS}
                    className="text-foreground-second"
                />
            </span>
        ) : (
            <Skeleton className={cn("h-5 w-full", STACK_CELL_CLASS)} />
        )}
    </div>
);

const CalendarControls = ({
    month,
    showToday,
    onPrevious,
    onNext,
    onToday,
    collaborators,
    filters,
    hasActiveFilters,
    onChangeSearch,
    onChangeCollaboratorIds,
    onClearFilters,
    action,
}: CalendarControlsProps) => (
    <div className="flex flex-wrap items-center justify-between gap-4">
        <div className="flex items-center gap-3">
            <Button
                variant="outline"
                aria-label="Previous month"
                onClick={onPrevious}
                disabled={!month}
                className={STEP_BUTTON_CLASS}
            >
                <ChevronLeft />
            </Button>
            <MonthLabel month={month} />
            <Button
                variant="outline"
                aria-label="Next month"
                onClick={onNext}
                disabled={!month}
                className={STEP_BUTTON_CLASS}
            >
                <ChevronRight />
            </Button>
            <SearchField
                value={filters.search}
                onChange={onChangeSearch}
                placeholder="Search sessions..."
            />
            <div className="shrink-0">
                <Filters
                    collaborators={collaborators}
                    selectedIds={filters.collaboratorIds}
                    onChange={onChangeCollaboratorIds}
                />
            </div>
            <ClearFiltersButton
                visible={hasActiveFilters}
                onClear={onClearFilters}
            />
            <ToolbarReveal visible={showToday}>
                <Button
                    variant="outline"
                    onClick={onToday}
                    className={cn(
                        "px-5 py-2 text-small",
                        TOOLBAR_CONTROL_HEIGHT,
                    )}
                >
                    Today
                </Button>
            </ToolbarReveal>
        </div>
        {action && <div className="flex items-center gap-3">{action}</div>}
    </div>
);

export default CalendarControls;
