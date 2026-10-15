"use client";
import { useEffect, useRef, useState } from "react";
import strokes from "@/data/featureStrokes.json";
import FeatureTile from "@/components/home/features/FeatureTile";
import { usePlayback } from "@/components/home/features/usePlayback";
import { MockCursor, StrokeGroup } from "@/components/home/MockStrokes";
import {
    STUDENT,
    STUDENT_COLOUR,
    TUTOR_COLOUR,
} from "@/components/home/StepIllustrations";
import UserAvatar, { AvatarPerson } from "@/components/UserAvatar";
import { penColour } from "@/lib/colours";
import {
    draw,
    elementPoint,
    hold,
    lift,
    placeCursor,
    playTimeline,
    Step,
    ViewWindow,
} from "@/lib/strokeTimeline";
import { toSvgPath } from "@/lib/strokePath";
import { cn } from "@/lib/utils";
import { Point } from "@/types/strokeTypes";

type CursorKey = "tutor" | "student";

const { tick } = strokes.linked;
const TICK_PATHS = tick.map(toSvgPath);
const TICK_BOX = { width: 40, height: 30 };

const VIEW: ViewWindow = { x: 0, y: 0, width: 100, height: 100 };

const TUTOR_PEN = penColour("Violet");
const PEN_WIDTH = 3;
const PEN_SPEED = 60;

const STUDENT_START = { x: 30, y: 96 };
const STUDENT_REST = { x: 38, y: 88 };
const TUTOR_START = { x: 94, y: 12 };
const TUTOR_REST = { x: 84, y: 94 };

const LINKED: AvatarPerson[] = [
    { id: "home-demo-student-3", firstName: "Priya", lastName: "Shah" },
    { id: "home-demo-student-7", firstName: "Leo", lastName: "Martin" },
];

const setAppear = (element: HTMLElement | null, t: number) => {
    if (!element) return;
    element.style.opacity = `${t}`;
    element.style.transform = `translateY(${(1 - t) * 8}px)`;
};

const Row = ({
    person,
    rowRef,
    children,
}: {
    person: AvatarPerson;
    rowRef?: React.Ref<HTMLDivElement>;
    children?: React.ReactNode;
}) => (
    <div
        ref={rowRef}
        className="flex items-center gap-3 px-4 py-3 border-t border-border"
    >
        <UserAvatar user={person} size="sm" />
        <span className="flex-1 truncate text-small">
            {person.firstName} {person.lastName}
        </span>
        {children}
    </div>
);

const LinkedStudents = ({ className }: { className?: string }) => {
    const { ref, ready, reduceMotion, run, finish, showReplay, replay } =
        usePlayback<HTMLDivElement>();
    const frameRef = useRef<HTMLDivElement>(null);
    const codeRef = useRef<HTMLDivElement>(null);
    const rowRef = useRef<HTMLDivElement>(null);
    const tickSvgRef = useRef<SVGSVGElement>(null);
    const tickRefs = useRef<SVGPathElement[]>([]);
    const tutorRef = useRef<HTMLDivElement>(null);
    const studentRef = useRef<HTMLDivElement>(null);
    const [pressed, setPressed] = useState(false);
    const [linked, setLinked] = useState(false);

    useEffect(() => {
        if (!ready) return;

        const frame = frameRef.current;
        const codePoint =
            elementPoint(codeRef.current, frame, VIEW, 0.5, 0.55) ??
            STUDENT_REST;
        const svg = tickSvgRef.current;
        const toView = ({ x, y }: Point): Point => {
            if (!svg || !frame) return TUTOR_REST;
            const box = svg.getBoundingClientRect();
            const outer = frame.getBoundingClientRect();
            return {
                x:
                    ((box.left +
                        (x / TICK_BOX.width) * box.width -
                        outer.left) /
                        outer.width) *
                    VIEW.width,
                y:
                    ((box.top +
                        (y / TICK_BOX.height) * box.height -
                        outer.top) /
                        outer.height) *
                    VIEW.height,
            };
        };

        const ticks = tickRefs.current.map((path) => {
            const step = draw<CursorKey>("tutor", path, PEN_SPEED);
            return { ...step, at: (t: number) => toView(step.at(t)) };
        });
        const tickStart = toView(tick[0][0]);
        const tickEnd = toView(tick[0][tick[0].length - 1]);

        const press = (t: number) => setPressed(t > 0 && t < 1);
        const link = (t: number) => {
            setLinked(t > 0);
            setAppear(rowRef.current, t);
        };

        const steps: Step<CursorKey>[] = [
            hold("student", STUDENT_START, 0.4),
            hold("tutor", TUTOR_START, 0),
            lift("student", STUDENT_START, codePoint, 70),
            hold("student", codePoint, 0.3, press),
            hold("student", codePoint, 0.5, link),
            lift("student", codePoint, STUDENT_REST, 70),
            lift("tutor", TUTOR_START, tickStart, 70),
            ...ticks,
            lift("tutor", tickEnd, TUTOR_REST, 70),
        ];

        const cursors = {
            tutor: tutorRef.current,
            student: studentRef.current,
        };
        return playTimeline(
            steps,
            (cursor, point) => placeCursor(cursors[cursor], point, VIEW),
            { reduceMotion, onComplete: finish },
        );
    }, [ready, reduceMotion, run, finish]);

    return (
        <FeatureTile
            title="Link a student once."
            body="Share a code and they’re linked for every lesson after. No emails, no invites."
            tileRef={ref}
            showReplay={showReplay}
            onReplay={replay}
            className={className}
            dotted={false}
        >
            <div
                ref={frameRef}
                aria-hidden
                className="relative w-full max-w-160 grid grid-cols-1 @lg:grid-cols-[2fr_3fr] gap-4 items-center py-4"
            >
                <div
                    ref={codeRef}
                    className={cn(
                        "flex flex-col gap-2 p-4 bg-card radius-surface border border-border shadow-2xl transition-colors duration-150",
                        pressed && "bg-card-background-hover",
                    )}
                >
                    <span className="text-caption text-foreground-third">
                        Link a student
                    </span>
                    <span className="text-heading font-poppins-bold tracking-widest tabular-nums">
                        7KM4QX
                    </span>
                    <span className="text-caption text-foreground-second">
                        {linked ? "Linked with Sam" : "Expires in 9:41"}
                    </span>
                </div>
                <div className="flex flex-col bg-card radius-surface border border-border shadow-2xl overflow-hidden">
                    <span className="px-4 py-3 text-caption text-foreground-third">
                        Your students
                    </span>
                    {LINKED.map((person) => (
                        <Row key={person.id} person={person} />
                    ))}
                    <div ref={rowRef} style={{ opacity: 0 }}>
                        <Row person={STUDENT}>
                            <svg
                                ref={tickSvgRef}
                                viewBox={`0 0 ${TICK_BOX.width} ${TICK_BOX.height}`}
                                fill="none"
                                strokeLinecap="round"
                                strokeLinejoin="round"
                                className="w-8 h-6 overflow-visible"
                            >
                                <StrokeGroup
                                    paths={TICK_PATHS}
                                    colour={TUTOR_PEN}
                                    width={PEN_WIDTH}
                                    pathRefs={tickRefs}
                                />
                            </svg>
                        </Row>
                    </div>
                </div>
                <div className="absolute inset-0 z-30 pointer-events-none">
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
        </FeatureTile>
    );
};

export default LinkedStudents;
