import arrow from "@/data/sketchArrow.json";
import { PEN_LINE_WIDTH } from "@/lib/genometry";
import { toSvgPath } from "@/lib/strokePath";
import { Point } from "@/types/strokeTypes";

export type PlacedShape = {
    points: Point[][];
    paths: string[];
    width: number;
    height: number;
};

type Placement = {
    size: number;
    rotation?: number;
};

const ARROW: Point[][] = arrow;

const bounds = (strokes: Point[][]) => {
    const all = strokes.flat();
    const xs = all.map((p) => p.x);
    const ys = all.map((p) => p.y);
    const minX = Math.min(...xs);
    const minY = Math.min(...ys);
    const maxX = Math.max(...xs);
    const maxY = Math.max(...ys);
    return { minX, minY, width: maxX - minX, height: maxY - minY };
};

export const placeArrow = ({ size, rotation = 0 }: Placement): PlacedShape => {
    const box = bounds(ARROW);
    const scale = size / Math.max(box.width, box.height);
    const halfWidth = (box.width * scale) / 2;
    const halfHeight = (box.height * scale) / 2;
    const cos = Math.cos(rotation);
    const sin = Math.sin(rotation);

    const turned = ARROW.map((stroke) =>
        stroke.map((p) => {
            const x = (p.x - box.minX) * scale - halfWidth;
            const y = (p.y - box.minY) * scale - halfHeight;
            return { x: x * cos - y * sin, y: x * sin + y * cos };
        }),
    );

    const turnedBox = bounds(turned);
    const points = turned.map((stroke) =>
        stroke.map((p) => ({
            x: p.x - turnedBox.minX + PEN_LINE_WIDTH,
            y: p.y - turnedBox.minY + PEN_LINE_WIDTH,
        })),
    );

    return {
        points,
        paths: points.map(toSvgPath),
        width: Math.ceil(turnedBox.width + PEN_LINE_WIDTH * 2),
        height: Math.ceil(turnedBox.height + PEN_LINE_WIDTH * 2),
    };
};
