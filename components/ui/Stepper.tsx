"use client";

import React from "react";
import { cn } from "@/lib/utils";

export type Step = {
    id: number;
    label: string;
};

type StepperProps = {
    steps: Step[];
    current: number;
    className?: string;
};

const Stepper = ({ steps, current, className }: StepperProps) => {
    const index = steps.findIndex((s) => s.id === current);
    const position = index + 1;
    const currentStep = steps[index];

    return (
        <div className={cn("flex flex-col gap-2", className)}>
            <p className="text-caption text-foreground-third">
                Step {position} of {steps.length}
                {currentStep ? ` · ${currentStep.label}` : ""}
            </p>
            <div
                role="progressbar"
                aria-valuemin={1}
                aria-valuemax={steps.length}
                aria-valuenow={position}
                aria-valuetext={currentStep?.label}
                className="h-1 w-full overflow-hidden rounded-full bg-foreground-third/25"
            >
                <div
                    className="h-full bg-cta transition-[width] duration-200"
                    style={{ width: `${(position / steps.length) * 100}%` }}
                />
            </div>
        </div>
    );
};

export default Stepper;
