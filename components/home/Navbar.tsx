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
import Image from "next/image";
import GetStartedButton from "./GetStartedButton";
import { Button } from "@/components/ui/button";

const Navbar = () => {
    const pathname = usePathname();
    const router = useRouter();
    const { user } = useUser();

    const isInWorkspace = pathname.startsWith("/board");
    const brandHref = isInWorkspace ? "/dashboard" : "/";
    const isAtBrandTarget = pathname === brandHref;

    const showPricing =
        !isInWorkspace &&
        !pathname.startsWith("/dashboard") &&
        pathname !== "/pricing";

    const pricingLink = showPricing ? (
        <Link href="/pricing" className="text-lg hover:underline">
            Pricing
        </Link>
    ) : null;

    const signInLink = (
        <Link href="/sign-in" className="text-lg hover:underline">
            Sign in
        </Link>
    );

    const guestBrand = (
        <div className="flex gap-4 items-center">
            <Image
                src={"/icons/chalkie-small-symbol.svg"}
                width={50}
                height={50}
                alt="Chalkie Chalkie logo"
            />
            <div
                className={`font-poppins-bold flex flex-col leading-tight ${
                    !isAtBrandTarget ? "cursor-pointer" : ""
                }`}
                onClick={
                    !isAtBrandTarget ? () => router.push(brandHref) : undefined
                }
            >
                <p className="text-xs text-foreground-second translate-y-1">
                    Welcome to
                </p>
                <p className="text-lg font-poppins-bold">Chalkie Chalkie</p>
            </div>
        </div>
    );

    return (
        <div className="h-[calc(50px+4svh)] px-4 lg:px-[6dvw] fixed w-full flex justify-between items-center z-40">
            <div
                aria-hidden
                className="pointer-events-none absolute inset-0 -z-10 bg-card backdrop-blur-sm border-b border-foreground/10"
            />
            <SignedIn>
                <div className="flex gap-4 items-center">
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
                        className={`font-poppins-bold flex flex-col leading-tight ${
                            !isAtBrandTarget ? "cursor-pointer" : ""
                        }`}
                        onClick={
                            !isAtBrandTarget
                                ? () => router.push(brandHref)
                                : undefined
                        }
                    >
                        <p className="text-caption text-foreground-second">
                            {user?.firstName ? `${user.firstName}'s` : "Your"}
                        </p>
                        <p>Chalkie Chalkie</p>
                    </div>
                </div>
                {pricingLink}
            </SignedIn>
            <ClerkLoading>
                {guestBrand}
                <div className="flex items-center gap-12">
                    {pricingLink}
                    {signInLink}
                    <Button size="sm" variant="secondary" tabIndex={-1}>
                        Get started
                    </Button>
                </div>
            </ClerkLoading>
            <SignedOut>
                {guestBrand}
                <div className="flex items-center gap-12">
                    {pricingLink}
                    {signInLink}
                    <GetStartedButton state="secondary" />
                </div>
            </SignedOut>
        </div>
    );
};

export default Navbar;
