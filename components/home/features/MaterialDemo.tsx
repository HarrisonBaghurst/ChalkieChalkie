"use client";
import { useEffect, useRef } from "react";
import { FileText } from "lucide-react";
import strokes from "@/data/featureStrokes.json";
import FeatureTile from "@/components/home/features/FeatureTile";
import { usePlayback } from "@/components/home/features/usePlayback";
import { MockCursor, StrokeGroup } from "@/components/home/MockStrokes";
import { TUTOR_COLOUR } from "@/components/home/StepIllustrations";
import { penColour } from "@/lib/colours";
import {
    ease,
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

const { circle } = strokes.material;
const CIRCLE_PATHS = circle.map(toSvgPath);

const VIEW: ViewWindow = { x: 0, y: 10, width: 480, height: 280 };

const TUTOR_PEN = penColour("Violet");
const PEN_WIDTH = 5;
const PEN_SPEED = 420;

const START = { x: 450, y: 260 };
const DROP = { x: 250, y: 150 };
const REST = { x: 300, y: 250 };

const PAGE = { width: 160, height: 210 };

const PAGES = [
    {
        x: 70,
        y: 40,
        blocks: [
            { y: 60, lines: [110, 90, 120] },
            { y: 140, lines: [100, 116] },
            { y: 200, lines: [80] },
        ],
    },
    {
        x: 250,
        y: 40,
        blocks: [
            { y: 60, lines: [120, 100] },
            { y: 120, lines: [90, 118, 70] },
            { y: 200, lines: [104] },
        ],
    },
];

const Page = ({
    x,
    y,
    blocks,
    pageRef,
}: (typeof PAGES)[number] & {
    pageRef: (element: SVGGElement | null) => void;
}) => (
    <g ref={pageRef} style={{ opacity: 0 }}>
        <rect
            x={x}
            y={y}
            width={PAGE.width}
            height={PAGE.height}
            rx={6}
            fill="var(--card-background)"
            stroke="var(--border)"
            strokeWidth={1.5}
        />
        {blocks.map((block) => (
            <g key={block.y}>
                <rect
                    x={x + 14}
                    y={block.y}
                    width={16}
                    height={8}
                    rx={2}
                    fill="var(--foreground-second)"
                />
                {block.lines.map((width, i) => (
                    <rect
                        key={i}
                        x={x + 38}
                        y={block.y + i * 14}
                        width={width - 28}
                        height={6}
                        rx={3}
                        fill="var(--foreground-third)"
                    />
                ))}
            </g>
        ))}
    </g>
);

const MaterialDemo = ({ className }: { className?: string }) => {
    const { ref, ready, reduceMotion, run, finish, showReplay, replay } =
        usePlayback<HTMLDivElement>();
    const circleRefs = useRef<SVGPathElement[]>([]);
    const pageRefs = useRef<SVGGElement[]>([]);
    const chipRef = useRef<HTMLDivElement>(null);
    const cursorRef = useRef<HTMLDivElement>(null);

    useEffect(() => {
        if (!ready) return;

        const showChip = (t: number) => {
            if (chipRef.current) chipRef.current.style.opacity = `${1 - t}`;
        };
        const land = (t: number) => {
            pageRefs.current.forEach((page, i) => {
                const k = ease(Math.min(Math.max(t * 1.6 - i * 0.6, 0), 1));
                page.style.opacity = `${k}`;
                page.style.transform = `translateY(${(1 - k) * 16}px)`;
            });
        };

        const circled = write<CursorKey>(
            "tutor",
            circleRefs.current,
            circle,
            DROP,
            PEN_SPEED,
        );

        const steps: Step<CursorKey>[] = [
            hold("tutor", START, 0.4, () => showChip(0)),
            lift("tutor", START, DROP, 420),
            hold("tutor", DROP, 0.2, showChip),
            hold("tutor", DROP, 0.8, land),
            hold("tutor", DROP, 0.3),
            ...circled.steps,
            lift("tutor", circled.end, REST),
        ];

        const place = (point: { x: number; y: number }) => {
            placeCursor(cursorRef.current, point, VIEW);
            placeCursor(chipRef.current, point, VIEW);
        };
        return playTimeline(steps, (_, point) => place(point), {
            reduceMotion,
            onComplete: finish,
        });
    }, [ready, reduceMotion, run, finish]);

    return (
        <FeatureTile
            title="Bring your own material."
            body="Paste in images or drop in a PDF, and every page lands on the board."
            tileRef={ref}
            showReplay={showReplay}
            onReplay={replay}
            className={className}
            visualClassName="min-h-56"
        >
            <div
                aria-hidden
                className="relative w-full max-w-120"
                style={{ aspectRatio: `${VIEW.width} / ${VIEW.height}` }}
            >
                <svg
                    viewBox={`${VIEW.x} ${VIEW.y} ${VIEW.width} ${VIEW.height}`}
                    fill="none"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    className="absolute inset-0 size-full overflow-visible"
                >
                    {PAGES.map((page, i) => (
                        <Page
                            key={page.x}
                            {...page}
                            pageRef={(element) => {
                                if (element) pageRefs.current[i] = element;
                            }}
                        />
                    ))}
                    <StrokeGroup
                        paths={CIRCLE_PATHS}
                        colour={TUTOR_PEN}
                        width={PEN_WIDTH}
                        pathRefs={circleRefs}
                    />
                </svg>
                <div
                    ref={chipRef}
                    className="absolute z-20"
                    style={{ left: "94%", top: "89%" }}
                >
                    <div className="ml-4 mt-8 flex items-center gap-2 px-3 py-1.5 bg-card radius-control border border-border shadow-2xl text-caption whitespace-nowrap">
                        <FileText className="size-4 text-foreground-second" />
                        worksheet.pdf
                    </div>
                </div>
                <MockCursor
                    cursorRef={cursorRef}
                    name="Tutor"
                    colour={TUTOR_COLOUR}
                    start={START}
                    view={VIEW}
                />
            </div>
        </FeatureTile>
    );
};

export default MaterialDemo;
