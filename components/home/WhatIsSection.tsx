import { GraduationCap, History, Link2Off } from "lucide-react";
import Highlighter from "@/components/home/Highlighter";
import WhatIsMockups from "@/components/home/WhatIsMockups";
import { HIGHLIGHT_COLOURS } from "@/lib/colours";

const LILAC =
    HIGHLIGHT_COLOURS.find(({ colour }) => colour === "Lilac")?.code ??
    HIGHLIGHT_COLOURS[0].code;

const POINTS = [
    {
        icon: Link2Off,
        title: "No links or codes",
        body: "Lessons appear on both dashboards.",
    },
    {
        icon: History,
        title: "Boards stay open",
        body: "Look back over the work before next time.",
    },
    {
        icon: GraduationCap,
        title: "Free for students",
        body: "Only the tutor needs a plan.",
    },
];

const WhatIsSection = () => {
    return (
        <section className="w-full px-4 lg:px-[6dvw] flex justify-center">
            <div className="w-full max-w-332 grid grid-cols-1 lg:grid-cols-[5fr_7fr] gap-16 lg:gap-32 items-center">
                <div className="flex flex-col gap-6">
                    <p className="text-small font-poppins-bold text-foreground">
                        <Highlighter colour={LILAC} className="px-2">
                            What is Chalkie Chalkie?
                        </Highlighter>
                    </p>
                    <h2 className="text-display leading-[1.05]">
                        A workspace that’s ready when you are.
                    </h2>
                    <p className="max-w-[58ch] text-body text-foreground-second">
                        Chalkie Chalkie is an online workspace built for
                        tutoring. Schedule a lesson and the board is ready for
                        you both when it’s time to start. Paste in your own
                        worksheets and past papers, and your student sees every
                        pen stroke as you make it.
                    </p>
                    <ul className="grid grid-cols-1 sm:grid-cols-3 gap-6 pt-6 border-t border-border">
                        {POINTS.map(({ icon: Icon, title, body }) => (
                            <li key={title} className="flex flex-col gap-2">
                                <Icon
                                    aria-hidden
                                    className="size-5 text-foreground-second"
                                />
                                <p className="text-small font-poppins-bold">
                                    {title}
                                </p>
                                <p className="text-caption text-foreground-third">
                                    {body}
                                </p>
                            </li>
                        ))}
                    </ul>
                </div>
                <WhatIsMockups />
            </div>
        </section>
    );
};

export default WhatIsSection;
