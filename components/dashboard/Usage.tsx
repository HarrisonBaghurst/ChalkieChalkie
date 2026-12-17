import { cn } from "@/lib/utils";
import { resolveUsageMeters, UsageMeter } from "@/lib/planUsage";
import { PlanEntitlements, PlanUsage } from "@/types/planTypes";

type UsageProps = {
    entitlements: PlanEntitlements;
    usage: PlanUsage | null;
    linkedStudents: number | null;
};

const Meter = ({ meter }: { meter: UsageMeter }) => (
    <div className="flex flex-col gap-2">
        <div className="flex items-baseline justify-between gap-3">
            <p className="text-body">{meter.label}</p>
            <p
                className={cn(
                    "text-body font-poppins-bold text-nowrap",
                    meter.atLimit ? "text-destructive" : "text-foreground",
                )}
            >
                {meter.tally}
            </p>
        </div>
        {meter.ratio !== null && (
            <div
                role="progressbar"
                aria-label={meter.label}
                aria-valuemin={0}
                aria-valuemax={100}
                aria-valuenow={Math.round(meter.ratio * 100)}
                className="h-1.5 w-full overflow-hidden rounded-full bg-foreground-third/25"
            >
                <div
                    style={{ width: `${meter.ratio * 100}%` }}
                    className={cn(
                        "h-full rounded-full transition-[width] duration-300",
                        meter.atLimit ? "bg-destructive" : "bg-foreground",
                    )}
                />
            </div>
        )}
        <p className="text-caption text-foreground-third">{meter.caption}</p>
    </div>
);

const Usage = ({ entitlements, usage, linkedStudents }: UsageProps) => {
    const meters = resolveUsageMeters(entitlements, usage, linkedStudents);

    return (
        <div className="flex flex-col gap-5">
            {meters.map((meter) => (
                <Meter key={meter.key} meter={meter} />
            ))}
        </div>
    );
};

export default Usage;
