"use client";
import { useState } from "react";
import type { ReactNode } from "react";
import { SignedOut } from "@clerk/nextjs";
import { Button } from "@/components/ui/button";
import StepperFormDialog from "../forms/StepperFormDialog";
import { BETA_REQUEST } from "@/lib/forms/betaRequest";

const GetStartedButton = ({
    state,
    className,
    children = "Get started",
}: {
    state: "primary" | "secondary";
    className?: string;
    children?: ReactNode;
}) => {
    const [showSendMessage, setShowSendMessage] = useState(false);

    return (
        <SignedOut>
            <Button
                size={state === "primary" ? "lg" : "default"}
                variant={state === "primary" ? "cta" : "primary"}
                onClick={() => setShowSendMessage(true)}
                className={className}
            >
                {children}
            </Button>
            {showSendMessage && (
                <StepperFormDialog
                    spec={BETA_REQUEST}
                    onClose={() => setShowSendMessage(false)}
                />
            )}
        </SignedOut>
    );
};

export default GetStartedButton;
