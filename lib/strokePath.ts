import { Point } from "@/types/strokeTypes";

const round = (value: number) => Math.round(value * 100) / 100;

export const toSvgPath = (pts: Point[]): string => {
    if (pts.length < 2) return "";

    const segments = [`M ${round(pts[0].x)} ${round(pts[0].y)}`];

    for (let i = 1; i < pts.length - 2; i++) {
        const xc = (pts[i].x + pts[i + 1].x) / 2;
        const yc = (pts[i].y + pts[i + 1].y) / 2;
        segments.push(
            `Q ${round(pts[i].x)} ${round(pts[i].y)} ${round(xc)} ${round(yc)}`,
        );
    }

    const last = pts.length - 1;
    segments.push(
        `Q ${round(pts[last - 1].x)} ${round(pts[last - 1].y)} ${round(pts[last].x)} ${round(pts[last].y)}`,
    );

    return segments.join(" ");
};
