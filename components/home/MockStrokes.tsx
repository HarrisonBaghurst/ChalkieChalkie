import { Ref, RefObject } from "react";
import RemoteCursor from "@/components/RemoteCursor";
import { cursorPosition, ViewWindow } from "@/lib/strokeTimeline";
import { Point } from "@/types/strokeTypes";

type StrokeGroupProps = {
    paths: string[];
    colour: string;
    width: number;
    opacity?: number;
    pathRefs?: RefObject<SVGPathElement[]>;
};

export const StrokeGroup = ({
    paths,
    colour,
    width,
    opacity,
    pathRefs,
}: StrokeGroupProps) => (
    <g stroke={colour} strokeOpacity={opacity} strokeWidth={width}>
        {paths.map((d, i) => (
            <path
                key={i}
                ref={
                    pathRefs &&
                    ((el) => {
                        if (el) pathRefs.current[i] = el;
                    })
                }
                d={d}
                style={pathRefs ? { opacity: 0 } : undefined}
            />
        ))}
    </g>
);

type MockCursorProps = {
    cursorRef: Ref<HTMLDivElement>;
    name: string;
    colour: string;
    start: Point;
    view: ViewWindow;
};

export const MockCursor = ({
    cursorRef,
    name,
    colour,
    start,
    view,
}: MockCursorProps) => (
    <div
        ref={cursorRef}
        className="absolute z-10"
        style={cursorPosition(start, view)}
    >
        <RemoteCursor colour={colour} name={name} />
    </div>
);
