"use client";
import { useEffect, useRef, useState } from "react";
import { useInView, useReducedMotion } from "motion/react";
import working from "@/data/whatIsWorking.json";
import MockBoard, { ReplayButton } from "@/components/home/MockBoard";
import { MockCursor, StrokeGroup } from "@/components/home/MockStrokes";
import {
    STUDENT,
    STUDENT_COLOUR,
    TUTOR,
    TUTOR_COLOUR,
} from "@/components/home/StepIllustrations";
import UserAvatar from "@/components/UserAvatar";
import { HIGHLIGHT_COLOURS, PEN_COLOURS } from "@/lib/colours";
import {
    elementPoint,
    hold,
    lift,
    placeCursor,
    playTimeline,
    Step,
    ViewWindow,
    write,
} from "@/lib/strokeTimeline";
import { toSvgPath } from "@/lib/strokePath";
import { cn } from "@/lib/utils";
import { Point } from "@/types/strokeTypes";

type CursorKey = "tutor" | "student";
type Tab = "upcoming" | "previous";

const colourCode = (
    list: { colour: string; code: string }[],
    name: string,
) =>
    list.find(({ colour }) => colour === name)?.code ?? list[0].code;

const TUTOR_PEN = colourCode(PEN_COLOURS, "Violet");
const STUDENT_PEN = colourCode(PEN_COLOURS, "Cyan");
const MINT = colourCode(HIGHLIGHT_COLOURS, "Mint");

const PEN_WIDTH = 6;
const HIGHLIGHT_WIDTH = 60;
const PEN_SPEED = 720;
const HIGHLIGHT_SPEED = 400;
const FADE = 0.5;

const PAGE = working.page;

const PATHS = {
    tutor: [...working.circles, ...working.fraction].map(toSvgPath),
    substitution: working.substitution.map(toSvgPath),
    highlight: working.highlight.map(toSvgPath),
    answer: working.answer.map(toSvgPath),
};

const VIEW: ViewWindow = { x: -170, y: 425, width: 1500, height: 1290 };

const TUTOR_START = { x: 700, y: 1235 };
const TUTOR_REST = { x: 1080, y: 1260 };
const STUDENT_START = { x: 1150, y: 1000 };
const STUDENT_PARK = { x: 900, y: 1480 };
const STUDENT_REST = { x: 960, y: 1600 };

const TABS: { tab: Tab | "all"; label: string; count: number }[] = [
    { tab: "upcoming", label: "Upcoming", count: 2 },
    { tab: "previous", label: "Previous", count: 3 },
    { tab: "all", label: "All", count: 5 },
];

const ROWS: Record<
    Tab,
    { title: string; when: string; status: string; dot: string }[]
> = {
    upcoming: [
        {
            title: "Parallel lines",
            when: "Thursday, 17:00",
            status: "Ready in 2 days",
            dot: "bg-warning",
        },
        {
            title: "Graph transformations",
            when: "9 Oct, 17:00",
            status: "Ready in 1 week",
            dot: "bg-warning",
        },
    ],
    previous: [
        {
            title: "Linear graphs",
            when: "Yesterday, 17:00",
            status: "Deletes in 29 days",
            dot: "bg-foreground-third",
        },
        {
            title: "Simultaneous equations",
            when: "22 Sep, 17:00",
            status: "Deletes in 22 days",
            dot: "bg-foreground-third",
        },
        {
            title: "Quadratic equations",
            when: "15 Sep, 17:00",
            status: "Deletes in 15 days",
            dot: "bg-foreground-third",
        },
    ],
};

const toWorld = (
    element: HTMLElement | null,
    container: HTMLElement | null,
    fx: number,
    fy: number,
): Point => elementPoint(element, container, VIEW, fx, fy) ?? STUDENT_PARK;

const setLayer = (element: HTMLElement | null, opacity: number) => {
    if (!element) return;
    element.style.opacity = `${opacity}`;
    element.style.visibility = opacity > 0 ? "visible" : "hidden";
};

const DashboardLayer = ({
    tab,
    layerRef,
    tabRef,
    rowRef,
}: {
    tab: Tab;
    layerRef: React.Ref<HTMLDivElement>;
    tabRef: React.Ref<HTMLSpanElement>;
    rowRef: React.Ref<HTMLDivElement>;
}) => (
    <div
        ref={layerRef}
        aria-hidden
        className="absolute inset-0 z-25 flex flex-col gap-6 p-8 bg-card radius-surface border border-border"
        style={{ opacity: 0, visibility: "hidden" }}
    >
        <p className="text-caption text-foreground-third">
            Chalkie Chalkie /{" "}
            <span className="font-poppins-bold text-foreground">Dashboard</span>
        </p>
        <div className="flex self-start gap-1 p-1 radius-control border border-border">
            {TABS.map(({ tab: key, label, count }) => (
                <span
                    key={key}
                    ref={key === "previous" ? tabRef : undefined}
                    className={cn(
                        "px-3 py-1.5 radius-control text-small text-foreground-third transition-colors duration-150",
                        key === tab &&
                            "bg-card-background-hover text-foreground",
                    )}
                >
                    {label} {count}
                </span>
            ))}
        </div>
        <div className="flex flex-col radius-surface border border-border overflow-hidden">
            <div className="grid grid-cols-[3rem_1.4fr_1fr_1.1fr] items-center gap-4 px-4 py-3 text-caption text-foreground-third border-b border-border">
                <span>People</span>
                <span>Header</span>
                <span>Start time</span>
                <span>Status</span>
            </div>
            {ROWS[tab].map(({ title, when, status, dot }, i) => (
                <div
                    key={title}
                    ref={i === 0 ? rowRef : undefined}
                    className="grid grid-cols-[3rem_1.4fr_1fr_1.1fr] items-center gap-4 px-4 py-4 text-small border-b border-border last:border-b-0 transition-colors duration-150"
                >
                    <UserAvatar user={TUTOR} size="sm" />
                    <span className="truncate">{title}</span>
                    <span className="truncate text-foreground-second">
                        {when}
                    </span>
                    <span className="flex items-center gap-2 text-foreground-second">
                        <span className={cn("size-1.5 rounded-full", dot)} />
                        {status}
                    </span>
                </div>
            ))}
        </div>
    </div>
);

const WhatIsMockups = () => {
    const wrapperRef = useRef<HTMLDivElement>(null);
    const frameRef = useRef<HTMLDivElement>(null);
    const dashboardRef = useRef<HTMLDivElement>(null);
    const tabRef = useRef<HTMLSpanElement>(null);
    const rowRef = useRef<HTMLDivElement>(null);
    const tutorRef = useRef<HTMLDivElement>(null);
    const studentRef = useRef<HTMLDivElement>(null);
    const substitutionRefs = useRef<SVGPathElement[]>([]);
    const highlightRefs = useRef<SVGPathElement[]>([]);
    const answerRefs = useRef<SVGPathElement[]>([]);
    const [after, setAfter] = useState(false);
    const [tab, setTab] = useState<Tab>("upcoming");
    const [run, setRun] = useState(0);
    const [done, setDone] = useState(false);
    const inView = useInView(wrapperRef, { once: true, amount: 0.5 });
    const reduceMotion = useReducedMotion();

    useEffect(() => {
        if (!inView && !reduceMotion) return;

        const tabPoint = toWorld(tabRef.current, frameRef.current, 0.5, 0.6);
        const rowPoint = toWorld(rowRef.current, frameRef.current, 0.3, 0.5);

        const substitution = write<CursorKey>(
            "student",
            substitutionRefs.current,
            working.substitution,
            STUDENT_START,
            PEN_SPEED,
        );
        const highlight = write<CursorKey>(
            "tutor",
            highlightRefs.current,
            working.highlight,
            TUTOR_START,
            HIGHLIGHT_SPEED,
        );
        const answer = write<CursorKey>(
            "student",
            answerRefs.current,
            working.answer,
            rowPoint,
            PEN_SPEED,
        );

        const toDashboard = (t: number) => {
            setLayer(dashboardRef.current, t);
            if (tutorRef.current) tutorRef.current.style.opacity = `${1 - t}`;
            setAfter(t >= 1);
        };
        const openPrevious = (t: number) =>
            setTab(t > 0 ? "previous" : "upcoming");
        const hoverRow = (t: number) =>
            rowRef.current?.classList.toggle(
                "bg-card-background-hover",
                t > 0,
            );
        const toBoard = (t: number) => setLayer(dashboardRef.current, 1 - t);

        const steps: Step<CursorKey>[] = [
            hold("tutor", TUTOR_START, 0.5),
            hold("student", STUDENT_START, 0),
            ...substitution.steps,
            lift("student", substitution.end, STUDENT_PARK),
            ...highlight.steps,
            lift("tutor", highlight.end, TUTOR_REST),
            hold("student", STUDENT_PARK, 0.6),
            hold("student", STUDENT_PARK, FADE, toDashboard),
            lift("student", STUDENT_PARK, tabPoint, 700),
            hold("student", tabPoint, 0.2, openPrevious),
            hold("student", tabPoint, 0.4),
            lift("student", tabPoint, rowPoint, 700),
            hold("student", rowPoint, 0.35, hoverRow),
            hold("student", rowPoint, FADE, toBoard),
            hold("student", rowPoint, 0.3),
            ...answer.steps,
            lift("student", answer.end, STUDENT_REST),
        ];

        const cursors = {
            tutor: tutorRef.current,
            student: studentRef.current,
        };
        return playTimeline(
            steps,
            (cursor, point) => placeCursor(cursors[cursor], point, VIEW),
            { reduceMotion, onComplete: () => setDone(true) },
        );
    }, [inView, reduceMotion, run]);

    const replay = () => {
        setDone(false);
        setRun((count) => count + 1);
    };

    return (
        <div ref={wrapperRef} className="relative">
            <MockBoard
                host={TUTOR}
                title="Linear graphs"
                people={after ? [STUDENT] : [TUTOR, STUDENT]}
                live={!after}
                actions={
                    done &&
                    !reduceMotion && <ReplayButton onReplay={replay} />
                }
            >
                <div
                    ref={frameRef}
                    className="relative w-full"
                    style={{ aspectRatio: `${VIEW.width} / ${VIEW.height}` }}
                >
                    <svg
                        viewBox={`${VIEW.x} ${VIEW.y} ${VIEW.width} ${VIEW.height}`}
                        fill="none"
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        className="absolute inset-0 size-full"
                    >
                        <image
                            href="/imgs/worksheet-linear-graphs.webp"
                            width={PAGE.width}
                            height={PAGE.height}
                        />
                        <StrokeGroup
                            paths={PATHS.highlight}
                            colour={MINT}
                            opacity={0.25}
                            width={HIGHLIGHT_WIDTH}
                            pathRefs={highlightRefs}
                        />
                        <StrokeGroup
                            paths={PATHS.tutor}
                            colour={TUTOR_PEN}
                            width={PEN_WIDTH}
                        />
                        <StrokeGroup
                            paths={PATHS.substitution}
                            colour={STUDENT_PEN}
                            width={PEN_WIDTH}
                            pathRefs={substitutionRefs}
                        />
                        <StrokeGroup
                            paths={PATHS.answer}
                            colour={STUDENT_PEN}
                            width={PEN_WIDTH}
                            pathRefs={answerRefs}
                        />
                    </svg>
                    <div
                        aria-hidden
                        className="absolute inset-0 z-30 pointer-events-none"
                    >
                        <MockCursor
                            cursorRef={studentRef}
                            name="Student"
                            colour={STUDENT_COLOUR}
                            start={STUDENT_START}
                            view={VIEW}
                        />
                        <MockCursor
                            cursorRef={tutorRef}
                            name="Tutor"
                            colour={TUTOR_COLOUR}
                            start={TUTOR_START}
                            view={VIEW}
                        />
                    </div>
                </div>
            </MockBoard>
            <DashboardLayer
                tab={tab}
                layerRef={dashboardRef}
                tabRef={tabRef}
                rowRef={rowRef}
            />
        </div>
    );
};

export default WhatIsMockups;
