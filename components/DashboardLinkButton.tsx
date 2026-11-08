"use client";

import { Button } from "@/components/ui/button";
import { useRouter } from "next/navigation";
import { SignedIn } from "@clerk/nextjs";
import { ChevronRight } from "lucide-react";

const DashboardLinkButton = ({
    className,
    variant = "primary",
}: {
    className?: string;
    variant?: "primary" | "cta";
}) => {
    const router = useRouter();

    const handleClick = () => {
        router.push("/dashboard");
    };

    return (
        <SignedIn>
            <Button
                size="lg"
                variant={variant}
                onClick={handleClick}
                className={className}
            >
                Open dashboard
                <ChevronRight />
            </Button>
        </SignedIn>
    );
};

export default DashboardLinkButton;
