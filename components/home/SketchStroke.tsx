"use client";
import { Ref } from "react";
import { motion, MotionValue } from "motion/react";
import { PlacedShape } from "@/lib/sketchArrow";
import { PEN_LINE_WIDTH } from "@/lib/genometry";

type SketchStrokeProps = {
    shape: PlacedShape;
    colour: string;
    className?: string;
    progress?: MotionValue<number>;
    leadRef?: Ref<SVGPathElement>;
};

const SketchStroke = ({
    shape,
    colour,
    className,
    progress,
    leadRef,
}: SketchStrokeProps) => (
    <svg
        aria-hidden
        width={shape.width}
        height={shape.height}
        viewBox={`0 0 ${shape.width} ${shape.height}`}
        fill="none"
        stroke={colour}
        strokeWidth={PEN_LINE_WIDTH}
        strokeLinecap="round"
        strokeLinejoin="round"
        className={className}
    >
        {shape.paths.map((d, i) =>
            progress ? (
                <motion.path
                    key={i}
                    ref={i === 0 ? leadRef : undefined}
                    d={d}
                    style={{ pathLength: progress }}
                />
            ) : (
                <path key={i} d={d} />
            ),
        )}
    </svg>
);

export default SketchStroke;
