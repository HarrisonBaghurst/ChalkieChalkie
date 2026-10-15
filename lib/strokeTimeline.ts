import { animate } from "motion/react";
import { Point } from "@/types/strokeTypes";

export type Step<K extends string> = {
    duration: number;
    cursor: K;
    at: (t: number) => Point;
    reveal?: (t: number) => void;
};

export type ViewWindow = {
    x: number;
    y: number;
    width: number;
    height: number;
};

const LIFT_SPEED = 900;
const LIFT_PAUSE = 0.08;

export const ease = (t: number) => t * t * (3 - 2 * t);

const distance = (a: Point, b: Point) => Math.hypot(b.x - a.x, b.y - a.y);

export const strokeEnd = (stroke: Point[]) => stroke[stroke.length - 1];

export const hold = <K extends string>(
    cursor: K,
    point: Point,
    duration: number,
    reveal?: (t: number) => void,
): Step<K> => ({
    duration,
    cursor,
    at: () => point,
    reveal,
});

export const lift = <K extends string>(
    cursor: K,
    from: Point,
    to: Point,
    speed = LIFT_SPEED,
): Step<K> => ({
    duration: LIFT_PAUSE + distance(from, to) / speed,
    cursor,
    at: (t) => {
        const k = ease(t);
        return {
            x: from.x + (to.x - from.x) * k,
            y: from.y + (to.y - from.y) * k,
        };
    },
});

export const draw = <K extends string>(
    cursor: K,
    path: SVGPathElement,
    speed: number,
): Step<K> => {
    const length = path.getTotalLength();
    path.style.strokeDasharray = `${length} ${length}`;
    return {
        duration: length / speed,
        cursor,
        at: (t) => {
            const { x, y } = path.getPointAtLength(ease(t) * length);
            return { x, y };
        },
        reveal: (t) => {
            path.style.strokeDashoffset = `${length * (1 - ease(t))}`;
            path.style.opacity = t > 0 ? "1" : "0";
        },
    };
};

export const write = <K extends string>(
    cursor: K,
    paths: SVGPathElement[],
    strokes: Point[][],
    from: Point,
    speed: number,
): { steps: Step<K>[]; end: Point } => {
    const steps: Step<K>[] = [];
    let at = from;
    paths.forEach((path, i) => {
        steps.push(lift(cursor, at, strokes[i][0]));
        steps.push(draw(cursor, path, speed));
        at = strokeEnd(strokes[i]);
    });
    return { steps, end: at };
};

export const cursorPosition = ({ x, y }: Point, view: ViewWindow) => ({
    left: `${((x - view.x) / view.width) * 100}%`,
    top: `${((y - view.y) / view.height) * 100}%`,
});

export const elementPoint = (
    element: HTMLElement | null,
    container: HTMLElement | null,
    view: ViewWindow,
    fx: number,
    fy: number,
): Point | null => {
    if (!element || !container) return null;
    const target = element.getBoundingClientRect();
    const frame = container.getBoundingClientRect();
    return {
        x:
            view.x +
            ((target.left + target.width * fx - frame.left) / frame.width) *
                view.width,
        y:
            view.y +
            ((target.top + target.height * fy - frame.top) / frame.height) *
                view.height,
    };
};

export const placeCursor = (
    element: HTMLElement | null,
    point: Point,
    view: ViewWindow,
) => {
    if (!element) return;
    const { left, top } = cursorPosition(point, view);
    element.style.left = left;
    element.style.top = top;
};

export const playTimeline = <K extends string>(
    steps: Step<K>[],
    place: (cursor: K, point: Point) => void,
    {
        reduceMotion,
        onComplete,
    }: { reduceMotion: boolean | null; onComplete?: () => void },
) => {
    const total = steps.reduce((sum, { duration }) => sum + duration, 0);

    const apply = (time: number) => {
        const current = new Map<K, Point>();
        let start = 0;
        for (const step of steps) {
            const t = Math.min(Math.max((time - start) / step.duration, 0), 1);
            if (time >= start) {
                step.reveal?.(t);
                current.set(step.cursor, step.at(t));
            } else if (!current.has(step.cursor)) {
                current.set(step.cursor, step.at(t));
            }
            start += step.duration;
        }
        current.forEach((point, cursor) => place(cursor, point));
    };

    if (reduceMotion) {
        apply(total);
        onComplete?.();
        return () => {};
    }

    for (const step of [...steps].reverse()) step.reveal?.(0);
    apply(0);
    const controls = animate(0, total, {
        duration: total,
        ease: "linear",
        onUpdate: apply,
        onComplete,
    });
    return () => controls.stop();
};
