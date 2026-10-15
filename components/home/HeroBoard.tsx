"use client";
import { useEffect, useRef, useState } from "react";
import { useReducedMotion } from "motion/react";
import equation from "@/data/heroEquation.json";
import MockBoard, { ReplayButton } from "@/components/home/MockBoard";
import { MockCursor, StrokeGroup } from "@/components/home/MockStrokes";
import {
    STUDENT,
    STUDENT_COLOUR,
    TUTOR,
    TUTOR_COLOUR,
} from "@/components/home/StepIllustrations";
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

const VIEW: ViewWindow = {
    x: 0,
    y: 0,
    width: equation.width,
    height: equation.height,
};

const PEN_PATHS = equation.pen.map(toSvgPath);
const HIGHLIGHT_PATHS = equation.highlight.map(toSvgPath);

const PEN_WIDTH = 5;
const HIGHLIGHT_WIDTH = 64;
const PEN_SPEED = 360;
const HIGHLIGHT_SPEED = 200;

const TUTOR_START = equation.pen[0][0];
const TUTOR_REST = { x: 380, y: 222 };
const STUDENT_REST = { x: 592, y: 36 };

const CHALK = penColour("Chalk");
const BUTTER =
    HIGHLIGHT_COLOURS.find(({ colour }) => colour === "Butter")?.code ??
    HIGHLIGHT_COLOURS[0].code;

const buildSteps = (pens: SVGPathElement[], highlights: SVGPathElement[]) => {
    const tutor = write<CursorKey>(
        "tutor",
        pens,
        equation.pen,
        TUTOR_START,
        PEN_SPEED,
    );
    const student = write<CursorKey>(
        "student",
        highlights,
        equation.highlight,
        STUDENT_REST,
        HIGHLIGHT_SPEED,
    );
    const steps: Step<CursorKey>[] = [
        hold("tutor", TUTOR_START, 0.6),
        ...tutor.steps,
        lift("tutor", tutor.end, TUTOR_REST),
        hold("student", STUDENT_REST, 0.3),
        ...student.steps,
    ];
    return steps;
};

const HeroBoard = ({ className }: { className?: string }) => {
    const penRefs = useRef<SVGPathElement[]>([]);
    const highlightRefs = useRef<SVGPathElement[]>([]);
    const tutorRef = useRef<HTMLDivElement>(null);
    const studentRef = useRef<HTMLDivElement>(null);
    const reduceMotion = useReducedMotion();
    const [run, setRun] = useState(0);
    const [done, setDone] = useState(false);

    useEffect(() => {
        const cursors = {
            tutor: tutorRef.current,
            student: studentRef.current,
        };
        return playTimeline(
            buildSteps(penRefs.current, highlightRefs.current),
            (cursor, point) => placeCursor(cursors[cursor], point, VIEW),
            { reduceMotion, onComplete: () => setDone(true) },
        );
    }, [reduceMotion, run]);

    const replay = () => {
        setDone(false);
        setRun((count) => count + 1);
    };

    return (
        <MockBoard
            host={TUTOR}
            title="Complex numbers"
            people={[TUTOR, STUDENT]}
            live
            actions={
                done && !reduceMotion && <ReplayButton onReplay={replay} />
            }
            className={className}
            bodyClassName="aspect-4/3 sm:aspect-16/9 lg:aspect-21/9 px-6 sm:px-24"
        >
            <div
                className="relative w-full max-w-160"
                style={{ aspectRatio: `${VIEW.width} / ${VIEW.height}` }}
            >
                <svg
                    viewBox={`0 0 ${VIEW.width} ${VIEW.height}`}
                    fill="none"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    className="absolute inset-0 size-full overflow-visible"
                >
                    <StrokeGroup
                        paths={HIGHLIGHT_PATHS}
                        colour={BUTTER}
                        opacity={0.25}
                        width={HIGHLIGHT_WIDTH}
                        pathRefs={highlightRefs}
                    />
                    <StrokeGroup
                        paths={PEN_PATHS}
                        colour={CHALK}
                        width={PEN_WIDTH}
                        pathRefs={penRefs}
                    />
                </svg>
                <MockCursor
                    cursorRef={studentRef}
                    name="Student"
                    colour={STUDENT_COLOUR}
                    start={STUDENT_REST}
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
        </MockBoard>
    );
};

export default HeroBoard;
