"use client";

import { Button } from "@/components/ui/button";
import { useRouter } from "next/navigation";
import { SignedIn } from "@clerk/nextjs";

const DashboardLinkButton = ({ className }: { className?: string }) => {
    const router = useRouter();

    const handleClick = () => {
        router.push("/dashboard");
    };

    return (
        <SignedIn>
            <Button size="lg" onClick={handleClick} className={className}>
                Open Dashboard
            </Button>
        </SignedIn>
    );
};

export default DashboardLinkButton;
