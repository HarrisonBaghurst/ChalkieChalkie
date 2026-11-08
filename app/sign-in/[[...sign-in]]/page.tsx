import { SignIn } from "@clerk/nextjs";
import React from "react";
import type { Metadata } from "next";

export const metadata: Metadata = {
    title: "Sign in",
    robots: { index: false, follow: false },
};

const page = () => {
    return (
        <div className="w-full h-dvh flex items-center justify-center bg-background grid-paper">
            <SignIn
                fallbackRedirectUrl="/dashboard"
                signUpFallbackRedirectUrl="/dashboard"
                appearance={{
                    elements: {
                        card: "brand-border shadow-2xl",
                        cardBox: "shadow-none",
                        headerTitle: "font-poppins-bold",
                    },
                }}
            />
        </div>
    );
};

export default page;
