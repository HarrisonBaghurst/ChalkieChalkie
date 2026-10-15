import Highlighter from "@/components/home/Highlighter";
import SketchStroke from "@/components/home/SketchStroke";
import {
    JoinIllustration,
    OpenIllustration,
    ScheduleIllustration,
    STUDENT_COLOUR,
    TUTOR_COLOUR,
} from "@/components/home/StepIllustrations";
import { placeArrow } from "@/lib/sketchArrow";
import { HIGHLIGHT_COLOURS } from "@/lib/colours";

const BUTTER =
    HIGHLIGHT_COLOURS.find(({ colour }) => colour === "Butter")?.code ??
    HIGHLIGHT_COLOURS[0].code;

const ARROW = placeArrow({ size: 120, rotation: -Math.PI / 2.4 });

const STEPS = [
    {
        title: "Schedule your lesson",
        body: "Pick a linked student and set a start time.",
        illustration: <ScheduleIllustration />,
        arrowColour: TUTOR_COLOUR,
    },
    {
        title: "Open it when it starts",
        body: "You’re the host. It won’t go live until you do.",
        illustration: <OpenIllustration />,
        arrowColour: STUDENT_COLOUR,
    },
    {
        title: "Your student joins from their dashboard",
        body: "No link to send, it’s just sitting in their upcoming lessons.",
        illustration: <JoinIllustration />,
        arrowColour: null,
    },
];

const HowItWorksSection = () => {
    return (
        <section className="w-full px-4 lg:px-[6dvw] py-[12svh] flex justify-center bg-background-second border-y border-border">
            <div className="w-full max-w-332 flex flex-col gap-16">
                <div className="self-center flex flex-col items-center gap-6 text-center">
                    <p className="text-small font-poppins-bold text-foreground">
                        <Highlighter colour={BUTTER} className="px-2">
                            How it works
                        </Highlighter>
                    </p>
                    <h2 className="text-display leading-[1.05] max-w-[16ch]">
                        Three steps to your first lesson.
                    </h2>
                    <p className="text-body text-foreground-second max-w-[28ch]">
                        From booking a lesson to working on the same board
                        together.
                    </p>
                </div>
                <ol className="grid grid-cols-1 md:grid-cols-3 gap-16 md:gap-x-8 lg:gap-x-16">
                    {STEPS.map(
                        ({ title, body, illustration, arrowColour }, i) => (
                            <li key={title} className="relative">
                                <div className="h-full flex flex-col gap-12">
                                    <div
                                        aria-hidden
                                        className="h-72 flex items-center justify-center"
                                    >
                                        {illustration}
                                    </div>
                                    <div className="flex items-start gap-8">
                                        <span className="text-display leading-none text-foreground-third">
                                            {i + 1}
                                        </span>
                                        <div className="flex flex-col gap-2">
                                            <h3 className="text-subheading">
                                                {title}
                                            </h3>
                                            <p className="text-body text-foreground-second">
                                                {body}
                                            </p>
                                        </div>
                                    </div>
                                </div>
                                {arrowColour && (
                                    <SketchStroke
                                        shape={ARROW}
                                        colour={arrowColour}
                                        className="hidden md:block absolute z-20 top-24 -right-22 lg:-right-24"
                                    />
                                )}
                            </li>
                        ),
                    )}
                </ol>
            </div>
        </section>
    );
};

export default HowItWorksSection;
