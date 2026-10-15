"use client";
import { useState } from "react";
import { SignedOut } from "@clerk/nextjs";
import { Button } from "@/components/ui/button";
import StepperFormDialog from "../forms/StepperFormDialog";
import { BETA_REQUEST } from "@/lib/forms/betaRequest";

const GetStartedButton = ({
    state,
    className,
}: {
    state: "primary" | "secondary";
    className?: string;
}) => {
    const [showSendMessage, setShowSendMessage] = useState(false);

    return (
        <SignedOut>
            <Button
                size={state === "primary" ? "lg" : "sm"}
                variant={state === "primary" ? "default" : "secondary"}
                onClick={() => setShowSendMessage(true)}
                className={className}
            >
                Get started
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
