import Link from "next/link";
import { CheckIcon, GraduationCap } from "lucide-react";
import Highlighter from "@/components/home/Highlighter";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { HIGHLIGHT_COLOURS } from "@/lib/colours";
import { PLAN_LABELS } from "@/lib/plans/labels";
import { PLAN_COPY, PLAN_ORDER } from "@/lib/plans/pricingCopy";
import { cn } from "@/lib/utils";
import { PlanId } from "@/types/planTypes";

const ROSE =
    HIGHLIGHT_COLOURS.find(({ colour }) => colour === "Rose")?.code ??
    HIGHLIGHT_COLOURS[0].code;

const RECOMMENDED: PlanId = "plus";

const SUMMARY_FEATURES = [0, 1, 4];

const summarise = (feature: string) =>
    feature.replace(/ — .*$/, "").replace(/\.$/, "");

const PlansSection = () => {
    return (
        <section className="w-full px-4 lg:px-[6dvw] py-[12svh] flex justify-center bg-background-second border-y border-border">
            <div className="w-full max-w-332 flex flex-col gap-16">
                <div className="self-center flex flex-col items-center gap-6 text-center">
                    <p className="text-small font-poppins-bold text-foreground">
                        <Highlighter colour={ROSE} className="px-2">
                            Pricing
                        </Highlighter>
                    </p>
                    <h2 className="text-display leading-[1.05] max-w-[14ch]">
                        Simple plans for all tutors.
                    </h2>
                    <p className="text-body text-foreground-second max-w-[34ch]">
                        Pick the plan that fits your timetable. Cancel whenever
                        you like.
                    </p>
                </div>
                <ul className="grid grid-cols-1 md:grid-cols-3 gap-6 lg:gap-8 items-stretch">
                    {PLAN_ORDER.map((plan) => {
                        const copy = PLAN_COPY[plan];
                        const label = PLAN_LABELS[plan];
                        const recommended = plan === RECOMMENDED;
                        return (
                            <li
                                key={plan}
                                className={cn(
                                    "flex flex-col gap-6 p-6 radius-surface shadow-2xl",
                                    recommended
                                        ? "brand-border [--bb-fill:color-mix(in_oklab,var(--brand)_8%,var(--card-background))]! md:-translate-y-4"
                                        : "bg-card border border-border",
                                )}
                            >
                                <div className="flex flex-col gap-3">
                                    <div className="flex items-center justify-between gap-2">
                                        <h3 className="text-subheading">
                                            {label}
                                        </h3>
                                        {recommended && (
                                            <Badge variant="highlight">
                                                Recommended
                                            </Badge>
                                        )}
                                    </div>
                                    <p className="text-body text-foreground-second">
                                        {copy.tagline}
                                    </p>
                                </div>
                                <div className="flex flex-col gap-1">
                                    <p className="flex items-baseline gap-2">
                                        <span className="text-display leading-none">
                                            {copy.price}
                                        </span>
                                        <span className="text-small text-foreground-third">
                                            {copy.cadence}
                                        </span>
                                    </p>
                                    <p className="text-caption text-foreground-third">
                                        {copy.pace} · inc. VAT
                                    </p>
                                </div>
                                <Button
                                    asChild
                                    size="sm"
                                    variant={
                                        recommended ? "default" : "secondary"
                                    }
                                    className="w-full"
                                >
                                    <Link href="/pricing#plans">
                                        Get {label}
                                    </Link>
                                </Button>
                                <ul className="flex flex-col gap-3 pt-6 border-t border-border">
                                    {SUMMARY_FEATURES.map((i) => (
                                        <li key={i} className="flex gap-3">
                                            <CheckIcon className="mt-1 size-4 shrink-0 text-brand" />
                                            <span className="text-small text-foreground-second">
                                                {summarise(copy.features[i])}
                                            </span>
                                        </li>
                                    ))}
                                </ul>
                            </li>
                        );
                    })}
                </ul>
                <div className="flex flex-col sm:flex-row items-center justify-between gap-6">
                    <p className="flex items-center gap-3 text-body text-foreground-second">
                        Students never pay. Only the tutor needs a plan.
                    </p>
                    <Button asChild variant="secondary" size="sm">
                        <Link href="/pricing#comparison">
                            View full comparison
                        </Link>
                    </Button>
                </div>
            </div>
        </section>
    );
};

export default PlansSection;
