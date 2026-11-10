import { cn } from "@/lib/utils";

type FixedDigitsProps = {
    value?: number;
    slots: number;
    className?: string;
};

export const digitSlotsFor = (max: number) => String(Math.max(0, max)).length;

const FixedDigits = ({ value, slots, className }: FixedDigitsProps) => {
    const digits = value === undefined ? "" : String(value);
    const cells = digits.padStart(Math.max(slots, digits.length), " ");

    return (
        <span className={cn("inline-flex", className)}>
            <span aria-hidden className="inline-flex">
                {cells.split("").map((char, i) => (
                    <span
                        key={i}
                        className="inline-block w-[0.64em] text-center"
                    >
                        {char === " " ? "" : char}
                    </span>
                ))}
            </span>
            {value !== undefined && <span className="sr-only">{value}</span>}
        </span>
    );
};

export default FixedDigits;
