import React, { useEffect, useMemo, useRef, useState } from "react";
import { Calendar } from "@/components/ui/calendar";
import { Button } from "@/components/ui/button";
import { opensImmediately, scheduleHorizon } from "@/lib/workspaceLifecycle";
import { useUsualTimes } from "@/hooks/useUsualTimes";
import { WorkspaceLimits } from "@/types/planTypes";
import PickerField, {
    PickerDivider,
    PickerHeading,
    PickerOption,
} from "./PickerField";

type WhenStepProps = {
    value: Date | null;
    initialDay?: Date;
    onChange: (value: Date | null) => void;
    limits: WorkspaceLimits | null;
};

const pad = (n: number) => String(n).padStart(2, "0");

const HOURS = Array.from({ length: 24 }, (_, i) => pad(i));
const QUARTER_HOURS = ["00", "15", "30", "45"];

const QUICK_DAYS = [
    { label: "Today", offset: 0 },
    { label: "Tomorrow", offset: 1 },
    { label: "In 1 week", offset: 7 },
    { label: "In 2 weeks", offset: 14 },
];

const startOfDay = (date: Date): Date =>
    new Date(date.getFullYear(), date.getMonth(), date.getDate());

const addDays = (date: Date, days: number): Date =>
    new Date(date.getFullYear(), date.getMonth(), date.getDate() + days);

const sameDay = (a: Date | undefined, b: Date): boolean =>
    !!a && startOfDay(a).getTime() === startOfDay(b).getTime();

const shortDay = (date: Date): string =>
    date.toLocaleDateString("en-GB", {
        weekday: "short",
        day: "numeric",
        month: "short",
    });

const longDay = (date: Date): string =>
    date.toLocaleDateString("en-GB", {
        weekday: "long",
        day: "numeric",
        month: "long",
    });

const TimeColumn = ({
    heading,
    options,
    selected,
    onPick,
}: {
    heading: string;
    options: string[];
    selected: string | null;
    onPick: (value: string) => void;
}) => {
    const listRef = useRef<HTMLDivElement>(null);

    useEffect(() => {
        const list = listRef.current;
        const target = list?.querySelector<HTMLElement>(
            `[data-value="${selected ?? "16"}"]`,
        );
        if (!list || !target) return;
        list.scrollTop =
            target.offsetTop - list.clientHeight / 2 + target.offsetHeight / 2;
    }, [selected]);

    return (
        <div className="flex flex-col">
            <PickerHeading>{heading}</PickerHeading>
            <div
                ref={listRef}
                className="relative flex max-h-48 flex-col overflow-y-auto"
            >
                {options.map((option) => (
                    <PickerOption
                        key={option}
                        data-value={option}
                        selected={selected === option}
                        onClick={() => onPick(option)}
                        className="justify-center"
                    >
                        {option}
                    </PickerOption>
                ))}
            </div>
        </div>
    );
};

const WhenStep = ({ value, initialDay, onChange, limits }: WhenStepProps) => {
    const usualTimes = useUsualTimes();
    const today = useMemo(() => startOfDay(new Date()), []);
    const horizon = useMemo(() => scheduleHorizon(), []);

    const [day, setDay] = useState<Date | undefined>(
        value
            ? startOfDay(value)
            : initialDay
              ? startOfDay(initialDay)
              : undefined,
    );
    const [hour, setHour] = useState<string | null>(
        value ? pad(value.getHours()) : null,
    );
    const [minute, setMinute] = useState<string | null>(
        value ? pad(value.getMinutes()) : null,
    );
    const [dayOpen, setDayOpen] = useState(false);
    const [timeOpen, setTimeOpen] = useState(false);

    const minuteOptions = useMemo(() => {
        if (minute === null || QUARTER_HOURS.includes(minute)) {
            return QUARTER_HOURS;
        }
        return [...QUARTER_HOURS, minute].sort();
    }, [minute]);

    const emit = (
        nextDay: Date | undefined,
        nextHour: string | null,
        nextMinute: string | null,
    ) => {
        if (!nextDay || nextHour === null || nextMinute === null) {
            onChange(null);
            return;
        }
        onChange(
            new Date(
                nextDay.getFullYear(),
                nextDay.getMonth(),
                nextDay.getDate(),
                Number(nextHour),
                Number(nextMinute),
            ),
        );
    };

    const pickDay = (next: Date | undefined) => {
        setDay(next);
        emit(next, hour, minute);
    };

    const pickTime = (nextHour: string | null, nextMinute: string | null) => {
        setHour(nextHour);
        setMinute(nextMinute);
        emit(day, nextHour, nextMinute);
    };

    const clear = () => {
        setDay(undefined);
        setHour(null);
        setMinute(null);
        onChange(null);
    };

    const quickDays = QUICK_DAYS.map((q) => ({
        ...q,
        date: addDays(today, q.offset),
    }));
    const currentTime =
        hour !== null && minute !== null ? `${hour}:${minute}` : null;
    const openableNow = limits !== null && opensImmediately(value, limits);

    const timeLabel =
        hour !== null || minute !== null
            ? `${hour ?? "--"}:${minute ?? "--"}`
            : null;

    return (
        <div className="flex flex-col gap-6">
            <div className="grid gap-4 sm:grid-cols-2">
                <PickerField
                    label="Day"
                    value={day ? shortDay(day) : null}
                    placeholder="Pick a day"
                    open={dayOpen}
                    onOpenChange={setDayOpen}
                >
                    {quickDays.map((q) => (
                        <PickerOption
                            key={q.label}
                            selected={sameDay(day, q.date)}
                            disabled={q.date > horizon}
                            onClick={() => {
                                pickDay(q.date);
                                setDayOpen(false);
                            }}
                        >
                            <span>{q.label}</span>
                            <span className="text-caption text-foreground-third">
                                {shortDay(q.date)}
                            </span>
                        </PickerOption>
                    ))}
                    <PickerDivider />
                    <Calendar
                        mode="single"
                        selected={day}
                        onSelect={(next) => {
                            pickDay(next);
                            setDayOpen(false);
                        }}
                        defaultMonth={day ?? today}
                        disabled={{ before: today, after: horizon }}
                        startMonth={today}
                        endMonth={horizon}
                    />
                </PickerField>

                <PickerField
                    label="Time"
                    value={timeLabel}
                    placeholder="Pick a time"
                    open={timeOpen}
                    onOpenChange={setTimeOpen}
                    contentClassName="min-w-56"
                >
                    {usualTimes.length > 0 && (
                        <>
                            {usualTimes.map((time) => {
                                const [h, m] = time.split(":");
                                return (
                                    <PickerOption
                                        key={time}
                                        selected={currentTime === time}
                                        onClick={() => {
                                            pickTime(h, m);
                                            setTimeOpen(false);
                                        }}
                                    >
                                        {time}
                                    </PickerOption>
                                );
                            })}
                            <PickerDivider />
                        </>
                    )}
                    <div className="grid grid-cols-2 gap-2">
                        <TimeColumn
                            heading="Hour"
                            options={HOURS}
                            selected={hour}
                            onPick={(h) => pickTime(h, minute)}
                        />
                        <TimeColumn
                            heading="Minute"
                            options={minuteOptions}
                            selected={minute}
                            onPick={(m) => {
                                pickTime(hour, m);
                                if (hour !== null) setTimeOpen(false);
                            }}
                        />
                    </div>
                </PickerField>
            </div>

            <div className="flex items-start justify-between gap-4 border-t border-foreground-third/15 pt-4">
                <div className="flex flex-col gap-1">
                    <p className="text-body text-foreground">
                        {value
                            ? `${longDay(value)}, ${pad(value.getHours())}:${pad(value.getMinutes())}`
                            : day
                              ? `${longDay(day)}, pick a time`
                              : timeLabel
                                ? `${timeLabel}, pick a day`
                                : "No start time"}
                    </p>
                    {!value && (
                        <p className="text-caption text-destructive-light">
                            It can&apos;t be opened and is deleted tonight.
                        </p>
                    )}
                    {openableNow && (
                        <p className="text-caption text-foreground-second">
                            You can open it as soon as you save.
                        </p>
                    )}
                </div>
                {(day || hour !== null || minute !== null) && (
                    <Button
                        variant="link"
                        size="xs"
                        onClick={clear}
                        className="px-0 text-caption text-foreground-third hover:text-foreground-second"
                    >
                        Clear
                    </Button>
                )}
            </div>
        </div>
    );
};

export default WhenStep;
