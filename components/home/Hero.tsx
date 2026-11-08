import Image from "next/image";
import { ClerkLoading } from "@clerk/nextjs";
import { ChevronRight, GraduationCap, History, Link2Off } from "lucide-react";
import { Button } from "@/components/ui/button";
import GetStartedButton from "@/components/home/GetStartedButton";
import DashboardLinkButton from "@/components/DashboardLinkButton";
import SelectionFrame from "@/components/home/SelectionFrame";
import RemoteCursor from "@/components/RemoteCursor";

const CTA_CLASS = "font-poppins-regular";

const Hero = () => {
    return (
        <section className="-mt-16 w-full px-4 lg:px-[2.5dvw] pt-[calc(50px+4svh)]">
            <div className="relative isolate flex min-h-[calc(100svh-50px-4svh-1rem)] lg:min-h-[calc(100svh-50px-4svh-2.5dvw)] w-full flex-col items-center gap-[8svh] overflow-clip rounded-4xl px-4 justify-center">
                <Image
                    src="/imgs/shader-gradient.webp"
                    alt=""
                    fill
                    priority
                    sizes="100vw"
                    className="-z-10 object-cover rotate-180"
                />
                <div
                    aria-hidden
                    className="absolute inset-0 -z-10 grid-paper [--paper-line:color-mix(in_oklab,var(--foreground)_20%,transparent)]"
                />
                <div
                    aria-hidden
                    className="w-[11dvw] h-[11dvw] bg-foreground/50 absolute bottom-[8dvw] -left-5 rotate-10 border-2 border-foreground"
                />
                <div
                    aria-hidden
                    className="w-[12dvw] h-[12dvw] bg-foreground/50 absolute top-[5dvw] -right-20 rounded-full border-2 border-foreground"
                />
                <div className="flex flex-col items-center gap-8 text-center">
                    <SelectionFrame>
                        <h1 className="text-hero text-foreground p-8">
                            Where effort becomes
                            <br />
                            Understanding.
                        </h1>
                        <div
                            aria-hidden
                            className="pointer-events-none absolute top-full left-full z-10 -mt-1 -ml-1"
                        >
                            <RemoteCursor name="Chalkie Chalkie" />
                        </div>
                    </SelectionFrame>
                    <p className="text-subheading font-poppins-regular font-normal leading-snug text-white">
                        A shared workspace for online tutoring.
                        <br />
                        Scheduled, private, and free for your students.
                    </p>
                    <div className="flex justify-center pt-2">
                        <GetStartedButton state="primary" className={CTA_CLASS}>
                            Get started today
                            <ChevronRight />
                        </GetStartedButton>
                        <DashboardLinkButton
                            variant="cta"
                            className={CTA_CLASS}
                        />
                        <ClerkLoading>
                            <Button
                                size="lg"
                                variant="cta"
                                tabIndex={-1}
                                className={CTA_CLASS}
                            >
                                Get started today
                                <ChevronRight />
                            </Button>
                        </ClerkLoading>
                    </div>
                </div>
            </div>
        </section>
    );
};

export default Hero;
