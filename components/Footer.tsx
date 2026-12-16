"use client";

import { useState } from "react";
import Link from "next/link";
import StepperFormDialog from "./forms/StepperFormDialog";
import ReportConcernDialog from "./ReportConcernDialog";
import { BETA_REQUEST } from "@/lib/forms/betaRequest";

const linkClass =
    "w-fit text-left text-body text-foreground-second hover:text-foreground transition-colors cursor-pointer hover:underline";

const Footer = () => {
    const [showSendMessage, setShowSendMessage] = useState(false);
    const [reporting, setReporting] = useState(false);

    return (
        <footer className="w-full px-4 lg:px-[6dvw] py-16 lg:py-20 flex justify-center bg-background-second border-t border-border">
            <div className="w-full max-w-332 flex flex-col gap-24">
                <div className="flex flex-col gap-12 lg:flex-row lg:justify-between">
                    <div className="flex flex-col gap-3">
                        <p className="text-heading font-poppins-bold">
                            Chalkie Chalkie
                        </p>
                        <p className="text-body text-foreground-second">
                            Where effort becomes understanding.
                        </p>
                    </div>
                    <div className="grid grid-cols-2 sm:grid-cols-3 gap-12 lg:gap-24">
                        <div className="flex flex-col gap-5">
                            <p className="text-subheading">Product</p>
                            <div className="flex flex-col gap-1">
                                <Link href="/" className={linkClass}>
                                    Home
                                </Link>
                                <Link href="/pricing" className={linkClass}>
                                    Pricing
                                </Link>
                                <Link href="/sign-in" className={linkClass}>
                                    Sign in
                                </Link>
                                <Link href="/dashboard" className={linkClass}>
                                    Dashboard
                                </Link>
                                <Link href="/changelog" className={linkClass}>
                                    Changelog
                                </Link>
                            </div>
                        </div>
                        <div className="flex flex-col gap-5">
                            <p className="text-subheading">Get in touch</p>
                            <div className="flex flex-col gap-1">
                                {/* TODO: point this at a dedicated general contact modal instead of the beta request modal */}
                                <button
                                    type="button"
                                    onClick={() => setShowSendMessage(true)}
                                    className={linkClass}
                                >
                                    Contact
                                </button>
                                <a
                                    href="https://github.com/HarrisonBaghurst/ChalkieChalkie"
                                    target="_blank"
                                    rel="noopener noreferrer"
                                    className={linkClass}
                                >
                                    GitHub
                                </a>
                                <button
                                    type="button"
                                    onClick={() => setReporting(true)}
                                    className={linkClass}
                                >
                                    Report a concern
                                </button>
                            </div>
                        </div>
                        <div className="flex flex-col gap-5">
                            <p className="text-subheading">Legal</p>
                            <div className="flex flex-col gap-1">
                                <Link
                                    href="/terms-of-service"
                                    className={linkClass}
                                >
                                    Terms of service
                                </Link>
                                <Link
                                    href="/privacy-policy"
                                    className={linkClass}
                                >
                                    Privacy policy
                                </Link>
                                <Link
                                    href="/cookie-policy"
                                    className={linkClass}
                                >
                                    Cookie policy
                                </Link>
                            </div>
                        </div>
                    </div>
                </div>
                <div className="flex flex-wrap gap-x-12 gap-y-2 text-caption text-foreground-third">
                    <p>© Chalkie Chalkie 2026</p>
                    <Link
                        href="/changelog"
                        className="transition-colors hover:text-foreground hover:underline"
                    >
                        v{process.env.NEXT_PUBLIC_VERSION}
                    </Link>
                    <p>Harrison Baghurst, trading as Chalkie Chalkie</p>
                </div>
            </div>
            {showSendMessage && (
                <StepperFormDialog
                    spec={BETA_REQUEST}
                    onClose={() => setShowSendMessage(false)}
                />
            )}
            <ReportConcernDialog
                open={reporting}
                onClose={() => setReporting(false)}
            />
        </footer>
    );
};

export default Footer;
