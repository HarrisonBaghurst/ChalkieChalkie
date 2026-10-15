import DashboardLinkButton from "@/components/DashboardLinkButton";
import Footer from "@/components/Footer";
import GetStartedButton from "@/components/home/GetStartedButton";
import type { Metadata } from "next";
import Link from "next/link";
import { ClerkLoading } from "@clerk/nextjs";
import { Button } from "@/components/ui/button";
import HeroLoginButton from "@/components/home/HeroLoginButton";
import HeroBoard from "@/components/home/HeroBoard";
import Highlighter from "@/components/home/Highlighter";
import SketchStroke from "@/components/home/SketchStroke";
import { placeArrow } from "@/lib/sketchArrow";
import { HIGHLIGHT_COLOURS } from "@/lib/colours";
import WhatIsSection from "@/components/home/WhatIsSection";
import HowItWorksSection from "@/components/home/HowItWorksSection";
import PlansSection from "@/components/home/PlansSection";
import FeaturesSection from "@/components/home/FeaturesSection";
import FAQSection from "@/components/home/FAQSection";
import FounderNoteSection from "@/components/home/FounderNoteSection";

export const metadata: Metadata = {
    alternates: { canonical: "/" },
};

const highlight = (name: string) =>
    HIGHLIGHT_COLOURS.find(({ colour }) => colour === name)?.code ??
    HIGHLIGHT_COLOURS[0].code;

const HERO_ARROW = placeArrow({ size: 110 });

const page = () => {
    return (
        <div className="relative isolate h-full flex flex-col items-center gap-[16svh]">
            <section className="w-full px-4 lg:px-[6dvw] pt-[12svh] flex justify-center">
                <div className="w-full max-w-332 flex flex-col items-center gap-16">
                    <div className="flex flex-col items-center gap-6 text-center">
                        <h1 className="text-display leading-[1.05] max-w-[20ch]">
                            Where effort becomes{" "}
                            <Highlighter colour={highlight("Lilac")}>
                                understanding.
                            </Highlighter>
                        </h1>
                        <p className="text-body text-foreground-second max-w-[38ch]">
                            A shared workspace for online tutoring. Scheduled,
                            private and free for your students.
                        </p>
                        <div className="relative flex flex-wrap justify-center gap-8 pt-4">
                            <GetStartedButton state={"primary"} />
                            <DashboardLinkButton />
                            <HeroLoginButton />
                            <ClerkLoading>
                                <Button size="lg" tabIndex={-1}>
                                    Get started
                                </Button>
                                <Button asChild size="lg" variant="secondary">
                                    <Link href="/sign-in">Sign in</Link>
                                </Button>
                            </ClerkLoading>
                            <SketchStroke
                                shape={HERO_ARROW}
                                colour="var(--brand)"
                                className="hidden lg:block absolute left-full top-1/2 ml-8"
                            />
                        </div>
                    </div>
                    <HeroBoard />
                </div>
            </section>
            <WhatIsSection />
            <HowItWorksSection />
            <FeaturesSection />
            <PlansSection />
            <FounderNoteSection />
            <FAQSection />
            <Footer />
        </div>
    );
};

export default page;
