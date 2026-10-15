"use client";
import { useEffect, useRef } from "react";
import strokes from "@/data/featureStrokes.json";
import FeatureTile from "@/components/home/features/FeatureTile";
import { usePlayback } from "@/components/home/features/usePlayback";
import { StrokeGroup } from "@/components/home/MockStrokes";
import { penColour } from "@/lib/colours";
import {
    cursorPosition,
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

type CursorKey = "pencil";

const { writing } = strokes.pencil;
const PATHS = writing.map(toSvgPath);

const VIEW: ViewWindow = { x: 0, y: 30, width: 380, height: 240 };

const CHALK = penColour("Chalk");
const PEN_WIDTH = 5;
const PEN_SPEED = 340;

const START = { x: 330, y: 250 };
const REST = { x: 340, y: 240 };
const PINCH_CENTRE = { x: 188, y: 150 };
const PINCH_SCALE = 1.4;
const FINGER_FROM = 24;
const FINGER_TO = 80;

const PencilDemo = ({ className }: { className?: string }) => {
    const { ref, ready, reduceMotion, run, finish, showReplay, replay } =
        usePlayback<HTMLDivElement>();
    const pathRefs = useRef<SVGPathElement[]>([]);
    const contentRef = useRef<SVGGElement>(null);
    const pencilRef = useRef<HTMLDivElement>(null);
    const fingerRefs = useRef<HTMLDivElement[]>([]);

    useEffect(() => {
        if (!ready) return;

        const showPencil = (t: number) => {
            if (pencilRef.current) pencilRef.current.style.opacity = `${1 - t}`;
        };
        const pinch = (t: number) => {
            const k = ease(t);
            const scale = 1 + (PINCH_SCALE - 1) * k;
            const { x, y } = PINCH_CENTRE;
            contentRef.current?.setAttribute(
                "transform",
                `translate(${x} ${y}) scale(${scale}) translate(${-x} ${-y})`,
            );
            const spread = FINGER_FROM + (FINGER_TO - FINGER_FROM) * k;
            fingerRefs.current.forEach((finger, i) => {
                const side = i === 0 ? -1 : 1;
                placeCursor(
                    finger,
                    { x: x + side * spread, y: y + side * spread * 0.45 },
                    VIEW,
                );
                finger.style.opacity = t > 0 && t < 0.95 ? "1" : "0";
            });
        };

        const written = write<CursorKey>(
            "pencil",
            pathRefs.current,
            writing,
            START,
            PEN_SPEED,
        );

        const steps: Step<CursorKey>[] = [
            hold("pencil", START, 0.4, () => showPencil(0)),
            ...written.steps,
            lift("pencil", written.end, REST),
            hold("pencil", REST, 0.3, showPencil),
            hold("pencil", REST, 1.1, pinch),
        ];

        return playTimeline(
            steps,
            (_, point) => placeCursor(pencilRef.current, point, VIEW),
            { reduceMotion, onComplete: finish },
        );
    }, [ready, reduceMotion, run, finish]);

    return (
        <FeatureTile
            title="Write with Apple Pencil."
            body="Palm rejection keeps your hand off the page. Pinch with two fingers to zoom."
            tileRef={ref}
            showReplay={showReplay}
            onReplay={replay}
            className={className}
            dotted={false}
        >
            <div
                aria-hidden
                className="w-full max-w-96 p-2.5 bg-card-background-hover radius-surface border border-border shadow-2xl"
            >
                <div
                    className="relative w-full overflow-hidden radius-control bg-background-second dotted-paper bg-size-[24px_24px]"
                    style={{ aspectRatio: `${VIEW.width} / ${VIEW.height}` }}
                >
                    <svg
                        viewBox={`${VIEW.x} ${VIEW.y} ${VIEW.width} ${VIEW.height}`}
                        fill="none"
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        className="absolute inset-0 size-full"
                    >
                        <g ref={contentRef}>
                            <StrokeGroup
                                paths={PATHS}
                                colour={CHALK}
                                width={PEN_WIDTH}
                                pathRefs={pathRefs}
                            />
                        </g>
                    </svg>
                    {[0, 1].map((i) => (
                        <div
                            key={i}
                            ref={(element) => {
                                if (element) fingerRefs.current[i] = element;
                            }}
                            className="absolute z-10 size-7 -translate-1/2 rounded-full bg-foreground/15 border border-foreground-second"
                            style={{ opacity: 0 }}
                        />
                    ))}
                    <div
                        ref={pencilRef}
                        className="absolute z-20"
                        style={cursorPosition(START, VIEW)}
                    >
                        <svg
                            viewBox="0 0 64 64"
                            className="absolute left-0 bottom-0 size-16"
                        >
                            <path
                                d="M 0 64 L 6 50 L 14 58 Z"
                                fill="var(--foreground-third)"
                            />
                            <path
                                d="M 6 50 L 52 4 A 5.7 5.7 0 0 1 60 12 L 14 58 Z"
                                fill="var(--foreground)"
                            />
                        </svg>
                    </div>
                </div>
            </div>
        </FeatureTile>
    );
};

export default PencilDemo;
