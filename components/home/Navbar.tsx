"use client";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import {
    ClerkLoading,
    SignedIn,
    SignedOut,
    UserButton,
    useUser,
} from "@clerk/nextjs";
import UserAvatar from "@/components/UserAvatar";
import GetStartedButton from "./GetStartedButton";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

const Navbar = () => {
    const pathname = usePathname();
    const router = useRouter();
    const { user } = useUser();

    const isInWorkspace = pathname.startsWith("/board");
    const brandHref = isInWorkspace ? "/dashboard" : "/";
    const isAtBrandTarget = pathname === brandHref;
    const isFramed = pathname === "/";

    const brandClick = !isAtBrandTarget
        ? () => router.push(brandHref)
        : undefined;

    const wordmark = (
        <p className="text-subheading text-foreground">Chalkie Chalkie</p>
    );

    const loginLink = (
        <Link
            href="/sign-in"
            className="text-body text-foreground hover:underline"
        >
            Login
        </Link>
    );

    const guestBrand = (
        <div
            className={cn(
                "flex gap-3 items-center",
                !isAtBrandTarget && "cursor-pointer",
            )}
            onClick={brandClick}
        >
            {wordmark}
        </div>
    );

    return (
        <div className="h-[calc(50px+4svh)] px-4 lg:px-[2.5dvw] fixed w-full flex justify-between items-center z-40">
            <div
                aria-hidden
                className={cn(
                    "pointer-events-none absolute inset-0 -z-10",
                    isFramed && "bg-background",
                )}
            />
            {isFramed && (
                <>
                    <div
                        aria-hidden
                        className="pointer-events-none absolute top-full left-4 lg:left-[2.5dvw] size-[calc(var(--radius)*2.6)] bg-[radial-gradient(circle_at_100%_100%,transparent_calc(var(--radius)*2.6),var(--color-background)_calc(var(--radius)*2.6+0.5px))]"
                    />
                    <div
                        aria-hidden
                        className="pointer-events-none absolute top-full right-4 lg:right-[2.5dvw] size-[calc(var(--radius)*2.6)] bg-[radial-gradient(circle_at_0%_100%,transparent_calc(var(--radius)*2.6),var(--color-background)_calc(var(--radius)*2.6+0.5px))]"
                    />
                </>
            )}
            <SignedIn>
                <div className="flex gap-3 items-center">
                    <div className="relative size-10 shrink-0">
                        {user && (
                            <UserAvatar
                                user={{
                                    id: user.id,
                                    firstName: user.firstName,
                                    lastName: user.lastName,
                                    email:
                                        user.primaryEmailAddress
                                            ?.emailAddress ?? null,
                                }}
                                size="lg"
                                className="absolute inset-0 size-10"
                            />
                        )}
                        <UserButton
                            appearance={{
                                elements: {
                                    rootBox: "absolute inset-0 z-10",
                                    avatarBox:
                                        "!w-10 !h-10 !rounded-sm opacity-0",
                                },
                            }}
                        />
                    </div>
                    <div
                        className={cn(
                            "flex flex-col leading-tight",
                            !isAtBrandTarget && "cursor-pointer",
                        )}
                        onClick={brandClick}
                    >
                        <p className="text-caption text-foreground-second">
                            {user?.firstName ? `${user.firstName}'s` : "Your"}
                        </p>
                        {wordmark}
                    </div>
                </div>
            </SignedIn>
            <ClerkLoading>
                {guestBrand}
                <div className="flex items-center gap-10">
                    {loginLink}
                    <Button
                        variant="primary"
                        tabIndex={-1}
                        className="text-small"
                    >
                        Get started
                    </Button>
                </div>
            </ClerkLoading>
            <SignedOut>
                {guestBrand}
                <div className="flex items-center gap-10">
                    {loginLink}
                    <GetStartedButton
                        state="secondary"
                        className="text-small"
                    />
                </div>
            </SignedOut>
        </div>
    );
};

export default Navbar;
