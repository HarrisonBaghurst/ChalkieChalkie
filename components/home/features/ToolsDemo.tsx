"use client";
import { useEffect, useRef, useState } from "react";
import strokes from "@/data/featureStrokes.json";
import FeatureTile from "@/components/home/features/FeatureTile";
import { usePlayback } from "@/components/home/features/usePlayback";
import { MockTool, MockToolbar } from "@/components/home/MockBoard";
import { MockCursor, StrokeGroup } from "@/components/home/MockStrokes";
import { TUTOR_COLOUR } from "@/components/home/StepIllustrations";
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

type CursorKey = "tutor";

const { sum, wrong, fix, highlight } = strokes.tools;

const PATHS = {
    sum: sum.map(toSvgPath),
    wrong: wrong.map(toSvgPath),
    fix: fix.map(toSvgPath),
    highlight: highlight.map(toSvgPath),
};

const VIEW: ViewWindow = { x: 20, y: 30, width: 440, height: 220 };

const CHALK = penColour("Chalk");
const BUTTER =
    HIGHLIGHT_COLOURS.find(({ colour }) => colour === "Butter")?.code ??
    HIGHLIGHT_COLOURS[0].code;
const PEN_WIDTH = 5;
const HIGHLIGHT_WIDTH = 50;
const PEN_SPEED = 380;
const HIGHLIGHT_SPEED = 260;

const START = { x: 400, y: 220 };
const REST = { x: 380, y: 200 };
const ERASE_FROM = { x: 344, y: 96 };

const ERASE_PATH = [
    { x: 344, y: 96 },
    { x: 376, y: 112 },
    { x: 340, y: 130 },
    { x: 378, y: 146 },
    { x: 342, y: 160 },
];

const ERASE_TO = ERASE_PATH[ERASE_PATH.length - 1];

const erase = (paths: SVGPathElement[]): Step<CursorKey> => ({
    duration: 0.8,
    cursor: "tutor",
    at: (t) => {
        const scaled = t * (ERASE_PATH.length - 1);
        const i = Math.min(Math.floor(scaled), ERASE_PATH.length - 2);
        const k = scaled - i;
        const a = ERASE_PATH[i];
        const b = ERASE_PATH[i + 1];
        return { x: a.x + (b.x - a.x) * k, y: a.y + (b.y - a.y) * k };
    },
    reveal: (t) => {
        if (t <= 0) return;
        paths.forEach((path) => (path.style.opacity = `${1 - t}`));
    },
});

const ToolsDemo = ({ className }: { className?: string }) => {
    const { ref, ready, reduceMotion, run, finish, showReplay, replay } =
        usePlayback<HTMLDivElement>();
    const sumRefs = useRef<SVGPathElement[]>([]);
    const wrongRefs = useRef<SVGPathElement[]>([]);
    const fixRefs = useRef<SVGPathElement[]>([]);
    const highlightRefs = useRef<SVGPathElement[]>([]);
    const cursorRef = useRef<HTMLDivElement>(null);
    const [tool, setTool] = useState<MockTool>("pen");

    useEffect(() => {
        if (!ready) return;

        const pick = (next: MockTool, previous: MockTool) => (t: number) =>
            setTool(t > 0 ? next : previous);

        const written = write<CursorKey>(
            "tutor",
            [...sumRefs.current, ...wrongRefs.current],
            [...sum, ...wrong],
            START,
            PEN_SPEED,
        );
        const fixed = write<CursorKey>(
            "tutor",
            fixRefs.current,
            fix,
            ERASE_TO,
            PEN_SPEED,
        );
        const highlighted = write<CursorKey>(
            "tutor",
            highlightRefs.current,
            highlight,
            fixed.end,
            HIGHLIGHT_SPEED,
        );

        const steps: Step<CursorKey>[] = [
            hold("tutor", START, 0.4, pick("pen", "pen")),
            ...written.steps,
            lift("tutor", written.end, ERASE_FROM),
            hold("tutor", ERASE_FROM, 0.3, pick("eraser", "pen")),
            erase(wrongRefs.current),
            hold("tutor", ERASE_TO, 0.3, pick("pen", "eraser")),
            ...fixed.steps,
            hold("tutor", fixed.end, 0.3, pick("highlighter", "pen")),
            ...highlighted.steps,
            lift("tutor", highlighted.end, REST),
        ];

        return playTimeline(
            steps,
            (_, point) => placeCursor(cursorRef.current, point, VIEW),
            { reduceMotion, onComplete: finish },
        );
    }, [ready, reduceMotion, run, finish]);

    return (
        <FeatureTile
            title="Tools like pen and paper."
            body="Pen, highlighter and eraser, plus select-and-move and undo."
            tileRef={ref}
            showReplay={showReplay}
            onReplay={replay}
            className={className}
            visualClassName="min-h-56"
        >
            <MockToolbar
                activeTool={tool}
                className="absolute z-20 left-4 top-1/2 -translate-y-1/2"
            />
            <div aria-hidden className="w-full max-w-120 pl-14">
                <div
                    className="relative w-full"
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
                            colour={BUTTER}
                            opacity={0.25}
                            width={HIGHLIGHT_WIDTH}
                            pathRefs={highlightRefs}
                        />
                        <StrokeGroup
                            paths={PATHS.sum}
                            colour={CHALK}
                            width={PEN_WIDTH}
                            pathRefs={sumRefs}
                        />
                        <StrokeGroup
                            paths={PATHS.wrong}
                            colour={CHALK}
                            width={PEN_WIDTH}
                            pathRefs={wrongRefs}
                        />
                        <StrokeGroup
                            paths={PATHS.fix}
                            colour={CHALK}
                            width={PEN_WIDTH}
                            pathRefs={fixRefs}
                        />
                    </svg>
                    <MockCursor
                        cursorRef={cursorRef}
                        name="Tutor"
                        colour={TUTOR_COLOUR}
                        start={START}
                        view={VIEW}
                    />
                </div>
            </div>
        </FeatureTile>
    );
};

export default ToolsDemo;
