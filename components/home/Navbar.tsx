"use client";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { ClerkLoading, SignedIn, SignedOut, useClerk } from "@clerk/nextjs";
import GetStartedButton from "./GetStartedButton";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

const Navbar = () => {
    const pathname = usePathname();
    const router = useRouter();
    const { signOut } = useClerk();

    const isInWorkspace = pathname.startsWith("/board");
    const brandHref = isInWorkspace ? "/dashboard" : "/";
    const isAtBrandTarget = pathname === brandHref;
    const isFramed = pathname === "/";

    const brandClick = !isAtBrandTarget
        ? () => router.push(brandHref)
        : undefined;

    const wordmark = (
        <p className="text-subheading font-semibold text-foreground">Chalkie Chalkie</p>
    );

    const loginLink = (
        <Link
            href="/sign-in"
            className="text-body text-foreground hover:underline"
        >
            Login
        </Link>
    );

    const brand = (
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
            {brand}
            <div className="flex items-center gap-10">
                <ClerkLoading>
                    {loginLink}
                    <Button
                        variant="primary"
                        tabIndex={-1}
                        className="text-small"
                    >
                        Get started
                    </Button>
                </ClerkLoading>
                <SignedOut>
                    {loginLink}
                    <GetStartedButton
                        state="secondary"
                        className="text-small"
                    />
                </SignedOut>
                <SignedIn>
                    <button
                        type="button"
                        onClick={() => signOut({ redirectUrl: "/" })}
                        className="cursor-pointer text-body text-foreground hover:underline"
                    >
                        Logout
                    </button>
                </SignedIn>
            </div>
        </div>
    );
};

export default Navbar;
