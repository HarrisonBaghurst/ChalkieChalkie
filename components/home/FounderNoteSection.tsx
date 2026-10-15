import Image from "next/image";
import Link from "next/link";
import { CheckIcon } from "lucide-react";
import DashboardLinkButton from "@/components/DashboardLinkButton";
import Highlighter from "@/components/home/Highlighter";
import { Button } from "@/components/ui/button";
import { HIGHLIGHT_COLOURS } from "@/lib/colours";

const BUTTER =
    HIGHLIGHT_COLOURS.find(({ colour }) => colour === "Butter")?.code ??
    HIGHLIGHT_COLOURS[0].code;

const PRINCIPLES = [
    "Students never pay.",
    "No need to send links anywhere.",
    "Ease of use is a top priority, for both students and tutors.",
];

const FounderNoteSection = () => {
    return (
        <section className="w-full px-4 lg:px-[6dvw] flex justify-center pt-16">
            <div className="w-full max-w-332 flex flex-col gap-12">
                <div className="flex flex-col items-center gap-6 text-center">
                    <p className="text-small font-poppins-bold text-foreground">
                        <Highlighter colour={BUTTER} className="px-2">
                            Our story
                        </Highlighter>
                    </p>
                    <h2 className="text-display leading-[1.05] max-w-[14ch]">
                        A note from the founder.
                    </h2>
                </div>
                <article className="flex flex-col gap-8 pt-8">
                    <div className="flex items-center gap-4 pb-8 border-b border-border">
                        <Image
                            src="/imgs/founder-image.jpeg"
                            alt="Harrison Baghurst"
                            width={800}
                            height={800}
                            sizes="64px"
                            className="size-16 shrink-0 radius-control object-cover border border-border"
                        />
                        <div className="flex flex-col">
                            <p className="text-subheading">Harrison Baghurst</p>
                            <p className="text-small text-foreground-third">
                                Founder &amp; developer
                            </p>
                        </div>
                    </div>
                    <div className="lg:columns-2 lg:gap-16 space-y-6 text-body text-foreground-second">
                        <p>
                            I’m Harrison Baghurst. I have a background in maths
                            tutoring and am the solo developer of Chalkie
                            Chalkie.
                        </p>
                        <p>
                            I set out building this platform for reasons I found
                            throughout my own tutoring. Within other products I
                            encountered issues with authentication, security and
                            loading times. Each of these ate into the potential
                            teaching time that I had with a student.
                        </p>
                        <p>
                            I struggled to find any whiteboard that fixed all of
                            these issues and did so in a way that felt like it
                            was correct for tutoring. This sparked the beginning
                            of Chalkie Chalkie.
                        </p>
                        <p>
                            Along the way, there were quality of life
                            improvements that I wanted to make. In-app
                            scheduling, feedback and direct messaging (coming
                            soon), would all make tutoring easier with less
                            distractions.
                        </p>
                        <div className="flex flex-col gap-4 break-inside-avoid">
                            <p>
                                Throughout Chalkie Chalkie’s development, I have
                                stuck with a few principles:
                            </p>
                            <ul className="flex flex-col gap-3">
                                {PRINCIPLES.map((principle) => (
                                    <li key={principle} className="flex gap-3">
                                        <CheckIcon className="mt-1 size-4 shrink-0 text-brand" />
                                        <span className="text-foreground">
                                            {principle}
                                        </span>
                                    </li>
                                ))}
                            </ul>
                        </div>
                        <p>
                            As a solo developer, you have my guarantee that
                            every message will be read. I am always happy to
                            hear suggestions for features or how to improve the
                            platform. Chalkie Chalkie is still within its
                            infancy and your suggestions stand a good chance of
                            being added (just keep an eye on the{" "}
                            <Link
                                href="/changelog"
                                className="text-foreground underline underline-offset-4 hover:text-brand transition-colors"
                            >
                                change-log
                            </Link>
                            ).
                        </p>
                        <p>I hope to hear from you soon.</p>
                        <div className="flex flex-wrap gap-4 pt-2 break-inside-avoid justify-end">
                            <Button size="sm" variant={"secondary"}>
                                Contact us
                            </Button>
                        </div>
                    </div>
                </article>
            </div>
        </section>
    );
};

export default FounderNoteSection;
