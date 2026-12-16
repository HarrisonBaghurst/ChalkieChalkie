"use client";

import Link from "next/link";
import { ClerkLoading, SignedIn, SignedOut } from "@clerk/nextjs";
import { ArrowLeft } from "lucide-react";
import { cn } from "@/lib/utils";

const returnClass =
    "inline-flex w-fit items-center gap-1.5 text-body text-foreground-second transition-colors hover:text-foreground hover:underline";

const ReturnLink = ({ href, label }: { href: string; label: string }) => (
    <Link href={href} className={returnClass}>
        <ArrowLeft aria-hidden className="size-4" />
        {label}
    </Link>
);

const ReturnButton = () => (
    <>
        <ClerkLoading>
            <span aria-hidden className={cn(returnClass, "invisible")}>
                <ArrowLeft className="size-4" />
                Back to dashboard
            </span>
        </ClerkLoading>
        <SignedOut>
            <ReturnLink href="/" label="Back to home" />
        </SignedOut>
        <SignedIn>
            <ReturnLink href="/dashboard" label="Back to dashboard" />
        </SignedIn>
    </>
);

export default ReturnButton;
