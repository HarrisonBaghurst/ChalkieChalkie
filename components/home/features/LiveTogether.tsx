"use client";
import { useEffect, useRef } from "react";
import strokes from "@/data/featureStrokes.json";
import FeatureTile from "@/components/home/features/FeatureTile";
import { usePlayback } from "@/components/home/features/usePlayback";
import { MockCursor, StrokeGroup } from "@/components/home/MockStrokes";
import {
    STUDENT,
    STUDENT_COLOUR,
    TUTOR,
    TUTOR_COLOUR,
} from "@/components/home/StepIllustrations";
import UserAvatar from "@/components/UserAvatar";
import { penColour } from "@/lib/colours";
import { HIGHLIGHT_COLOURS } from "@/lib/colours";
import {
    hold,
    lift,
    placeCursor,
    playTimeline,
    Step,
    ViewWindow,
    write,
} from "@/lib/strokeTimeline";
import { toSvgPath } from "@/lib/strokePath";

type CursorKey = "tutor" | "student";

const { question, working, answer, highlight, tick } = strokes.live;

const PATHS = {
    question: question.map(toSvgPath),
    working: working.map(toSvgPath),
    answer: answer.map(toSvgPath),
    highlight: highlight.map(toSvgPath),
    tick: tick.map(toSvgPath),
};

const VIEW: ViewWindow = { x: -40, y: 20, width: 620, height: 600 };

const TUTOR_PEN = penColour("Violet");
const STUDENT_PEN = penColour("Cyan");
const PEN_WIDTH = 6;
const PEN_SPEED = 520;
const MINT =
    HIGHLIGHT_COLOURS.find(({ colour }) => colour === "Mint")?.code ??
    HIGHLIGHT_COLOURS[0].code;
const HIGHLIGHT_WIDTH = 60;
const HIGHLIGHT_SPEED = 300;

const TUTOR_START = { x: 470, y: 90 };
const TUTOR_REST = { x: 500, y: 250 };
const TUTOR_END = { x: 500, y: 520 };
const STUDENT_START = { x: 420, y: 560 };
const STUDENT_REST = { x: 360, y: 560 };

const LiveTogether = ({ className }: { className?: string }) => {
    const { ref, ready, reduceMotion, run, finish, showReplay, replay } =
        usePlayback<HTMLDivElement>();
    const questionRefs = useRef<SVGPathElement[]>([]);
    const workingRefs = useRef<SVGPathElement[]>([]);
    const answerRefs = useRef<SVGPathElement[]>([]);
    const tickRefs = useRef<SVGPathElement[]>([]);
    const highlightRefs = useRef<SVGPathElement[]>([]);
    const tutorRef = useRef<HTMLDivElement>(null);
    const studentRef = useRef<HTMLDivElement>(null);

    useEffect(() => {
        if (!ready) return;

        const tutorQuestion = write<CursorKey>(
            "tutor",
            questionRefs.current,
            question,
            TUTOR_START,
            PEN_SPEED,
        );
        const studentWorking = write<CursorKey>(
            "student",
            workingRefs.current,
            working,
            STUDENT_START,
            PEN_SPEED,
        );
        const studentAnswer = write<CursorKey>(
            "student",
            answerRefs.current,
            answer,
            studentWorking.end,
            PEN_SPEED,
        );
        const studentHighlight = write<CursorKey>(
            "student",
            highlightRefs.current,
            highlight,
            studentAnswer.end,
            HIGHLIGHT_SPEED,
        );
        const tutorTick = write<CursorKey>(
            "tutor",
            tickRefs.current,
            tick,
            TUTOR_REST,
            PEN_SPEED,
        );

        const steps: Step<CursorKey>[] = [
            hold("tutor", TUTOR_START, 0.5),
            hold("student", STUDENT_START, 0),
            ...tutorQuestion.steps,
            lift("tutor", tutorQuestion.end, TUTOR_REST),
            hold("student", STUDENT_START, 0.3),
            ...studentWorking.steps,
            ...studentAnswer.steps,
            ...studentHighlight.steps,
            lift("student", studentHighlight.end, STUDENT_REST),
            ...tutorTick.steps,
            lift("tutor", tutorTick.end, TUTOR_END),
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
            title="Draw together, live."
            body="Every stroke and cursor shows up for both of you as it happens."
            tileRef={ref}
            showReplay={showReplay}
            onReplay={replay}
            className={className}
        >
            <div className="absolute z-20 top-4 left-4 flex items-center gap-1">
                <UserAvatar user={TUTOR} size="sm" />
                <UserAvatar user={STUDENT} size="sm" />
            </div>
            <div
                aria-hidden
                className="relative w-full max-w-160"
                style={{ aspectRatio: `${VIEW.width} / ${VIEW.height}` }}
            >
                <svg
                    viewBox={`${VIEW.x} ${VIEW.y} ${VIEW.width} ${VIEW.height}`}
                    fill="none"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    className="absolute inset-0 size-full overflow-visible"
                >
                    <StrokeGroup
                        paths={PATHS.highlight}
                        colour={MINT}
                        opacity={0.25}
                        width={HIGHLIGHT_WIDTH}
                        pathRefs={highlightRefs}
                    />
                    <StrokeGroup
                        paths={PATHS.question}
                        colour={TUTOR_PEN}
                        width={PEN_WIDTH}
                        pathRefs={questionRefs}
                    />
                    <StrokeGroup
                        paths={PATHS.working}
                        colour={STUDENT_PEN}
                        width={PEN_WIDTH}
                        pathRefs={workingRefs}
                    />
                    <StrokeGroup
                        paths={PATHS.answer}
                        colour={STUDENT_PEN}
                        width={PEN_WIDTH}
                        pathRefs={answerRefs}
                    />
                    <StrokeGroup
                        paths={PATHS.tick}
                        colour={TUTOR_PEN}
                        width={PEN_WIDTH}
                        pathRefs={tickRefs}
                    />
                </svg>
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
        </FeatureTile>
    );
};

export default LiveTogether;
