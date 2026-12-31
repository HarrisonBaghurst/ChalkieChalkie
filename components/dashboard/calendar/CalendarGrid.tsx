"use client";

import { useMemo } from "react";
import { userInfo, Workspace } from "@/types/userTypes";
import { cn } from "@/lib/utils";
import {
    CALENDAR_WEEKDAYS,
    dayKey,
    formatDayLabel,
    groupByDay,
    monthGrid,
    startOfDay,
} from "@/lib/calendarMonth";
import CalendarDay from "./CalendarDay";
import CalendarLesson from "./CalendarLesson";

type CalendarGridProps = {
    month: Date | null;
    ready: boolean;
    now: number;
    cutoff: number;
    workspaces: Workspace[];
    usersMap: Record<string, userInfo>;
    friends: userInfo[];
    canCreateOn: (day: Date) => boolean;
    onCreate: (day: Date) => void;
    onUpdated: (workspace: Workspace, collaborators: userInfo[]) => void;
    onDeleted: (workspaceId: string) => void;
};

const PLACEHOLDER_WEEKS = 5;

const WEEK_ROWS_CLASS: Record<number, string> = {
    4: "grid-rows-4",
    5: "grid-rows-5",
    6: "grid-rows-6",
};

const HEAD_CELL_CLASS =
    "px-3 py-3 text-left text-caption font-poppins-regular text-foreground-third";

const CalendarGrid = ({
    month,
    ready,
    now,
    cutoff,
    workspaces,
    usersMap,
    friends,
    canCreateOn,
    onCreate,
    onUpdated,
    onDeleted,
}: CalendarGridProps) => {
    const days = useMemo(() => (month ? monthGrid(month) : []), [month]);
    const byDay = useMemo(() => groupByDay(workspaces), [workspaces]);
    const todayKey = dayKey(startOfDay(new Date(now)));
    const weeks = month ? days.length / 7 : PLACEHOLDER_WEEKS;

    return (
        <div className="flex min-h-0 w-full min-w-0 flex-1 flex-col">
            <div
                aria-hidden
                className="grid grid-cols-7 radius-surface rounded-b-none border border-foreground-third/15 bg-background-second"
            >
                {CALENDAR_WEEKDAYS.map((weekday) => (
                    <div key={weekday} className={HEAD_CELL_CLASS}>
                        {weekday}
                    </div>
                ))}
            </div>
            <div className="relative min-h-0 flex-1">
                <div
                    className={cn(
                        "absolute inset-0 grid grid-cols-7 gap-px overflow-hidden radius-surface rounded-t-none border border-t-0 border-foreground-third/15 bg-foreground-third/10",
                        WEEK_ROWS_CLASS[weeks],
                    )}
                >
                    {month
                        ? days.map((day) => {
                              const key = dayKey(day);
                              const inMonth = day.getMonth() === month.getMonth();
                              const lessons = ready ? (byDay.get(key) ?? []) : [];
                              return (
                                  <CalendarDay
                                      key={key}
                                      date={day}
                                      inMonth={inMonth}
                                      isToday={key === todayKey}
                                      label={formatDayLabel(day)}
                                      onCreate={
                                          ready && canCreateOn(day)
                                              ? () => onCreate(day)
                                              : undefined
                                      }
                                  >
                                      {lessons.map((workspace) => {
                                          const past =
                                              new Date(
                                                  workspace.startTime!,
                                              ).getTime() < cutoff;
                                          return (
                                              <CalendarLesson
                                                  key={workspace.id}
                                                  workspace={workspace}
                                                  bucket={
                                                      past ? "previous" : "upcoming"
                                                  }
                                                  dimmed={past || !inMonth}
                                                  usersMap={usersMap}
                                                  friends={friends}
                                                  onUpdated={onUpdated}
                                                  onDeleted={onDeleted}
                                              />
                                          );
                                      })}
                                  </CalendarDay>
                              );
                          })
                        : Array.from({ length: PLACEHOLDER_WEEKS * 7 }, (_, i) => (
                              <div key={i} className="bg-card-background" />
                          ))}
                </div>
            </div>
        </div>
    );
};

export default CalendarGrid;
