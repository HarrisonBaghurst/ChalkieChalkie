import { cn } from "@/lib/utils";

type HighlighterProps = {
    colour: string;
    className?: string;
    children: React.ReactNode;
};

const Highlighter = ({ colour, className, children }: HighlighterProps) => (
    <span className={cn("relative z-0 inline-block", className)}>
        <svg
            aria-hidden
            viewBox="0 0 100 20"
            preserveAspectRatio="none"
            className="absolute -z-10 left-0 top-[55%] h-[0.5em] w-full -translate-y-1/2 -rotate-1 overflow-visible"
        >
            <path
                d="M 6 11 C 22 8, 45 11, 60 10 S 86 8, 95 9"
                fill="none"
                stroke={colour}
                strokeOpacity={0.25}
                strokeLinecap="round"
                strokeLinejoin="round"
                vectorEffect="non-scaling-stroke"
                style={{ strokeWidth: "0.85em" }}
            />
        </svg>
        {children}
    </span>
);

export default Highlighter;
